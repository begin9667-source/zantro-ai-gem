import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const VerifyInput = z.object({
  order_id: z.string().uuid(),
  payment_id: z.string().uuid(),
  screenshot_path: z.string().min(1),
  expected_amount: z.number().positive(),
  method: z.string().min(1),
  account_number: z.string().optional(),
});

export const verifyPaymentScreenshot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => VerifyInput.parse(d))
  .handler(async ({ data, context }) => {
    const started = Date.now();
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: order } = await supabase.from("orders").select("*").eq("id", data.order_id).maybeSingle();
    if (!order || order.user_id !== userId) throw new Error("Order not found");

    await supabaseAdmin.from("orders").update({ status: "verifying" }).eq("id", data.order_id);

    const { data: signed, error: signErr } = await supabaseAdmin.storage
      .from("screenshots")
      .createSignedUrl(data.screenshot_path, 600);
    if (signErr || !signed?.signedUrl) throw new Error("Screenshot unavailable");

    const apiKey = process.env.LOVABLE_API_KEY;
    let decision: "approved" | "rejected" | "needs_review" = "needs_review";
    let confidence = 0;
    let extracted: Record<string, unknown> = {};
    let reason = "AI unavailable";
    let flags: string[] = [];

    if (apiKey) {
      const prompt = `You are a payment screenshot verifier for a Myanmar digital marketplace.
Analyze this ${data.method.toUpperCase()} mobile-transfer screenshot.

Expected:
- Amount: ${data.expected_amount} MMK
- Receiver: ${data.account_number ?? "Zantro Digital"}
- Method: ${data.method}

Extract: amount_paid, sender_name, sender_phone, receiver_account, transaction_id, paid_at_text.
Flag tampering, mismatched amount/receiver, obvious fakes, duplicate transaction ids.

Respond ONLY in strict JSON:
{"decision":"approved"|"rejected"|"needs_review","confidence":0..1,"extracted":{...},"reason":"...","flags":["..."]}.
Approve ONLY if amount matches exactly and receiver looks correct.`;

      try {
        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Lovable-API-Key": apiKey,
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "user",
                content: [
                  { type: "text", text: prompt },
                  { type: "image_url", image_url: { url: signed.signedUrl } },
                ],
              },
            ],
            response_format: { type: "json_object" },
          }),
        });
        const raw = await res.json();
        const txt: string = raw?.choices?.[0]?.message?.content ?? "{}";
        const parsed = JSON.parse(txt);
        decision = parsed.decision === "approved" || parsed.decision === "rejected" ? parsed.decision : "needs_review";
        confidence = Number(parsed.confidence ?? 0);
        extracted = (parsed.extracted ?? {}) as Record<string, unknown>;
        reason = String(parsed.reason ?? "");
        flags = Array.isArray(parsed.flags) ? parsed.flags : [];
      } catch (e) {
        reason = `AI error: ${(e as Error).message}`;
      }
    }

    const extractedJson = extracted as never;
    const flagsJson = flags as never;

    await supabaseAdmin
      .from("payments")
      .update({
        ai_decision: decision,
        ai_confidence: confidence,
        ai_extracted: extractedJson,
        fraud_flags: flagsJson,
      })
      .eq("id", data.payment_id);

    await supabaseAdmin.from("ai_verification_logs").insert({
      order_id: data.order_id,
      payment_id: data.payment_id,
      model: "google/gemini-2.5-flash",
      decision,
      confidence,
      extracted: extractedJson,
      raw_response: { reason, flags } as never,
      prompt: "payment-verification",
      duration_ms: Date.now() - started,
    });

    if (decision === "approved" && confidence >= 0.85) {
      await supabaseAdmin
        .from("orders")
        .update({ status: "approved", approved_at: new Date().toISOString() })
        .eq("id", data.order_id);
      // bump sales
      const { data: prod } = await supabaseAdmin.from("products").select("sales_count").eq("id", order.product_id).maybeSingle();
      await supabaseAdmin
        .from("products")
        .update({ sales_count: (prod?.sales_count ?? 0) + 1 })
        .eq("id", order.product_id);
      await supabaseAdmin.from("notifications").insert({
        user_id: userId,
        type: "order_approved",
        title_my: "Order အတည်ပြုပြီးပါပြီ",
        title_en: "Order approved",
        body_my: `Order ${order.order_number} ပြီးစီးပါပြီ။`,
        body_en: `Order ${order.order_number} approved.`,
        link: `/order/${data.order_id}`,
      });
    } else if (decision === "rejected") {
      await supabaseAdmin
        .from("orders")
        .update({ status: "rejected", rejection_reason: reason })
        .eq("id", data.order_id);
      await supabaseAdmin.from("notifications").insert({
        user_id: userId,
        type: "order_rejected",
        title_my: "Order ပယ်ချခံရသည်",
        title_en: "Order rejected",
        body_my: reason || "Support ထံ ဆက်သွယ်ပါ",
        body_en: reason || "Please contact support.",
        link: `/order/${data.order_id}`,
      });
    } else {
      await supabaseAdmin
        .from("orders")
        .update({ status: "verifying" })
        .eq("id", data.order_id);
    }

    return { decision, confidence, reason, flags, extracted: JSON.parse(JSON.stringify(extracted)) as Record<string, string | number | boolean | null> };
  });
