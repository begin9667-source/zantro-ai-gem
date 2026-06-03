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

type AiVerdict = {
  decision: "approved" | "rejected" | "needs_review";
  confidence: number;
  extracted: Record<string, unknown>;
  reason: string;
  flags: string[];
};

export const verifyPaymentScreenshot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => VerifyInput.parse(d))
  .handler(async ({ data, context }) => {
    const started = Date.now();
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Confirm order belongs to user
    const { data: order } = await supabase.from("orders").select("*").eq("id", data.order_id).maybeSingle();
    if (!order || order.user_id !== userId) throw new Error("Order not found");

    // Sign URL for AI to inspect screenshot
    const { data: signed, error: signErr } = await supabaseAdmin.storage
      .from("screenshots")
      .createSignedUrl(data.screenshot_path, 600);
    if (signErr || !signed?.signedUrl) throw new Error("Screenshot unavailable");

    const apiKey = process.env.LOVABLE_API_KEY;
    let verdict: AiVerdict = {
      decision: "needs_review",
      confidence: 0,
      extracted: {},
      reason: "AI unavailable",
      flags: [],
    };

    if (apiKey) {
      const prompt = `You are a payment screenshot verifier for a Myanmar digital marketplace.
Analyze this payment screenshot for a ${data.method.toUpperCase()} mobile transfer.

Expected:
- Amount: ${data.expected_amount} MMK (Myanmar Kyat)
- Account receiver number: ${data.account_number ?? "Zantro Digital account"}
- Method: ${data.method}

Extract: amount_paid, sender_name, sender_phone, receiver_account, transaction_id, paid_at_text.
Detect tampering, mismatched amount, wrong receiver, obvious fakes, duplicated transaction ids.

Respond ONLY in strict JSON:
{"decision":"approved"|"rejected"|"needs_review","confidence":0..1,"extracted":{...},"reason":"...","flags":["..."]}
Approve only if amount matches exactly and receiver matches.`;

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
        verdict = {
          decision: parsed.decision === "approved" || parsed.decision === "rejected" ? parsed.decision : "needs_review",
          confidence: Number(parsed.confidence ?? 0),
          extracted: parsed.extracted ?? {},
          reason: String(parsed.reason ?? ""),
          flags: Array.isArray(parsed.flags) ? parsed.flags : [],
        };
      } catch (e) {
        verdict.reason = `AI error: ${(e as Error).message}`;
      }
    }

    // Update payment row with AI decision (via admin bc payments has no UPDATE policy)
    await supabaseAdmin
      .from("payments")
      .update({
        ai_decision: verdict.decision,
        ai_confidence: verdict.confidence,
        ai_extracted: verdict.extracted,
        fraud_flags: verdict.flags,
      })
      .eq("id", data.payment_id);

    // Log
    await supabaseAdmin.from("ai_verification_logs").insert({
      order_id: data.order_id,
      payment_id: data.payment_id,
      model: "google/gemini-2.5-flash",
      decision: verdict.decision,
      confidence: verdict.confidence,
      extracted: verdict.extracted,
      raw_response: verdict as unknown as Record<string, unknown>,
      duration_ms: Date.now() - started,
    });

    // Auto-approve only if high confidence
    if (verdict.decision === "approved" && verdict.confidence >= 0.85) {
      await supabaseAdmin
        .from("orders")
        .update({ status: "completed", approved_at: new Date().toISOString() })
        .eq("id", data.order_id);
      await supabaseAdmin.rpc("noop").then(() => null).catch(() => null);
      // bump sales
      await supabaseAdmin
        .from("products")
        .update({ sales_count: ((order.product_snapshot as { sales_count?: number } | null)?.sales_count ?? 0) + 1 })
        .eq("id", order.product_id);
      await supabaseAdmin.from("notifications").insert({
        user_id: userId,
        type: "order_approved",
        title_my: "Order အတည်ပြုပြီးပါပြီ",
        title_en: "Order approved",
        body_my: `Order ${order.order_number} ပြီးစီးပါပြီ။ Download လုပ်နိုင်ပါပြီ။`,
        body_en: `Order ${order.order_number} is approved. You can download now.`,
        link: `/order/${data.order_id}`,
      });
    } else if (verdict.decision === "rejected") {
      await supabaseAdmin
        .from("orders")
        .update({ status: "rejected", rejection_reason: verdict.reason })
        .eq("id", data.order_id);
      await supabaseAdmin.from("notifications").insert({
        user_id: userId,
        type: "order_rejected",
        title_my: "Order ပယ်ချခံရသည်",
        title_en: "Order rejected",
        body_my: verdict.reason || "ပြန်လည်စစ်ဆေးရန် support သို့ဆက်သွယ်ပါ",
        body_en: verdict.reason || "Please contact support.",
        link: `/order/${data.order_id}`,
      });
    } else {
      await supabaseAdmin
        .from("orders")
        .update({ status: "paid" })
        .eq("id", data.order_id);
    }

    return verdict;
  });
