import { useQuery } from "@tanstack/react-query";
import { bannerPreviewUrl } from "@/lib/bannerImage";

/** Shows banner artwork to its owner or an admin, including before and after the campaign. */
export function BannerPreviewImage({ url, alt, className }: { url: string; alt: string; className?: string }) {
  const { data, isError } = useQuery({ queryKey: ["banner-preview", url], queryFn: () => bannerPreviewUrl(url), staleTime: 30 * 60_000 });
  if (isError) return <span className="text-xs text-muted-foreground">Image unavailable</span>;
  return data ? <img src={data} alt={alt} className={className} /> : null;
}
