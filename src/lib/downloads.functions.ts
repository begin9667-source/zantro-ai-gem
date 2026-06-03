import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getSignedDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ order_id: z.string().uuid(), product_file_id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: order } = await supabase.from("orders").select("*").eq("id", data.order_id).maybeSingle();
    if (!order || order.user_id !== userId) throw new Error("Order not found");
    if (order.status !== "completed") throw new Error("Order not yet approved");

    const { data: file } = await supabaseAdmin
      .from("product_files")
      .select("*")
      .eq("id", data.product_file_id)
      .maybeSingle();
    if (!file || file.product_id !== order.product_id) throw new Error("File not found");

    // Enforce download_limit
    const { count } = await supabaseAdmin
      .from("downloads")
      .select("id", { count: "exact", head: true })
      .eq("order_id", data.order_id);
    const { data: product } = await supabaseAdmin
      .from("products")
      .select("download_limit")
      .eq("id", order.product_id)
      .maybeSingle();
    const limit = product?.download_limit ?? 5;
    if ((count ?? 0) >= limit) throw new Error("Download limit reached");

    const { data: signed, error } = await supabaseAdmin.storage
      .from("files")
      .createSignedUrl(file.storage_path, 300, { download: file.file_name });
    if (error || !signed) throw new Error("Could not generate download link");

    await supabaseAdmin.from("downloads").insert({
      user_id: userId,
      order_id: data.order_id,
      product_id: order.product_id,
      product_file_id: file.id,
    });

    return { url: signed.signedUrl, file_name: file.file_name };
  });
