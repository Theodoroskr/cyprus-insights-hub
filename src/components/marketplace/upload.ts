import { supabase } from "@/integrations/supabase/client";

/** Uploads an image to the buyer's own marketplace folder and returns its public address. */
export async function uploadMarketplaceImage(userId: string, file: File, maxKb = 3072): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error("Use a JPG, PNG, WebP or GIF image");
  if (file.size > maxKb * 1024) throw new Error(`Image must be ${maxKb} KB or smaller`);
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-60);
  const path = `mp/${userId}/${Date.now()}-${safe}`;
  const { error } = await supabase.storage.from("banner-images").upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw new Error(error.message);
  return supabase.storage.from("banner-images").getPublicUrl(path).data.publicUrl;
}
