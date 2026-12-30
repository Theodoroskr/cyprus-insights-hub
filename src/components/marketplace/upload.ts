import { supabase } from "@/integrations/supabase/client";
import { uploadBannerImage } from "@/lib/bannerImage";

function imagePath(userId: string, file: File, maxKb: number): string {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error("Use a JPG, PNG, WebP or GIF image");
  if (file.size > maxKb * 1024) throw new Error(`Image must be ${maxKb} KB or smaller`);
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" }[file.type];
  const safe = file.name.toLowerCase().replace(/\.[^.]*$/, "").replace(/[^a-z0-9]+/g, "-").slice(-50) || "image";
  return `mp/${userId}/${Date.now()}-${safe}.${ext}`;
}

/** Uploads an article image to the buyer's own marketplace folder and returns its public address. */
export async function uploadMarketplaceImage(userId: string, file: File, maxKb = 3072): Promise<string> {
  const path = imagePath(userId, file, maxKb);
  const { error } = await supabase.storage.from("banner-images").upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw new Error(error.message);
  return supabase.storage.from("banner-images").getPublicUrl(path).data.publicUrl;
}

/** Uploads banner artwork privately; it becomes public only while its campaign is live. */
export const uploadCampaignImage = async (userId: string, file: File, maxKb: number): Promise<string> =>
  uploadBannerImage(imagePath(userId, file, maxKb), file);
