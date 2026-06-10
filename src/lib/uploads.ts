import { supabase } from "@/integrations/supabase/client";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif"]);

export async function uploadScreenshot(file: File, userId: string): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error("Only image files (jpg, png, webp, gif) are allowed");
  }
  const mime = file.type || "image/jpeg";
  if (!ALLOWED_IMAGE_TYPES.has(mime)) {
    throw new Error("Invalid image type");
  }
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("screenshots").upload(path, file, {
    contentType: mime,
    upsert: false,
  });
  if (error) throw error;
  return path;
}
