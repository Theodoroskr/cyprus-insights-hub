import { supabase } from "@/integrations/supabase/client";

/** Campaign images are private files; this address returns them only while their banner is live. */
const MARK = "/functions/v1/banner-image/";
const BUCKET = "banner-campaigns";

export const bannerImageUrl = (path: string) => `${import.meta.env.VITE_SUPABASE_URL}${MARK}${path}`;

/** Private storage path of a campaign image, or null for any other picture. */
export const bannerImagePath = (url: string): string | null => url.split(MARK)[1] || null;

export async function uploadBannerImage(path: string, file: File): Promise<string> {
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw new Error(error.message);
  return bannerImageUrl(path);
}

/** Address for previewing artwork that is not live; works only for its owner or an admin. */
export async function bannerPreviewUrl(url: string): Promise<string> {
  const path = bannerImagePath(url);
  if (!path) return url;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}
