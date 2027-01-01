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

/** Artwork that is not live, read with the viewer's own access each time; no shareable link is created. */
export async function bannerPreviewFile(path: string): Promise<Blob> {
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error) throw new Error(error.message);
  return data;
}
