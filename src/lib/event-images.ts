import { supabase } from "@/integrations/supabase/client";

export const EVENT_IMAGE_BUCKET = "event-images";
export const MAX_EVENT_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function validateEventImageFile(file: File): string | null {
  if (!(file.type in ALLOWED_TYPES)) return "Choose a JPG, PNG or WebP image.";
  if (file.size > MAX_EVENT_IMAGE_BYTES) return "The image must be 5 MB or smaller.";
  return null;
}

/**
 * Uploads to the public `event-images` bucket under the user's own folder (enforced by Storage RLS)
 * and returns the public URL to store in events.image_url.
 */
export async function uploadEventImage(file: File, userId: string): Promise<string> {
  const problem = validateEventImageFile(file);
  if (problem) throw new Error(problem);
  const extension = ALLOWED_TYPES[file.type];
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(EVENT_IMAGE_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return supabase.storage.from(EVENT_IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
