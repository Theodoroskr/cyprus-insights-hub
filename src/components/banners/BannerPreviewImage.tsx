import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { bannerImagePath, bannerPreviewFile } from "@/lib/bannerImage";

/** Shows banner artwork to its owner or an admin, including before and after the campaign. */
export function BannerPreviewImage({ url, alt, className }: { url: string; alt: string; className?: string }) {
  const path = bannerImagePath(url);
  const { data: file, isError } = useQuery({ queryKey: ["banner-preview", path], queryFn: () => bannerPreviewFile(path!), enabled: !!path, staleTime: 5 * 60_000 });
  const [local, setLocal] = useState<string | null>(null);
  useEffect(() => {
    if (!file) { setLocal(null); return; }
    const address = URL.createObjectURL(file);
    setLocal(address);
    return () => URL.revokeObjectURL(address);
  }, [file]);

  if (isError) return <span className="text-xs text-muted-foreground">Image unavailable</span>;
  const src = path ? local : url;
  return src ? <img src={src} alt={alt} className={className} /> : null;
}
