import { cn } from "@/lib/utils";
import type { NetworkEdition } from "@/lib/networkEditions";

/** Newspaper nameplate lockup: square serif "BH" mark, serif edition name. Matches the broadsheet masthead. */
export function BrandLockup({ edition, inverse = false, className, compact = false, lang: langProp }: { edition: NetworkEdition; inverse?: boolean; className?: string; compact?: boolean; lang?: "en" | "el" }) {
  const lang = langProp ?? (typeof localStorage !== "undefined" && localStorage.getItem("gr-lang") === "en" ? "en" : "el");
  const ink = inverse ? "text-[hsl(var(--newsprint))]" : "text-[hsl(var(--ink))]";
  const box = inverse ? "bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))]" : "bg-[hsl(var(--ink))] text-[hsl(var(--newsprint))]";
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span aria-hidden className={cn("font-serif font-black leading-none grid place-items-center tracking-tight", box, compact ? "h-7 w-7 text-[15px]" : "h-8 w-8 text-[17px]")}>BH</span>
      <span className={cn("font-serif font-black leading-none tracking-tight", ink, compact ? "hidden sm:inline" : "")}>
        {edition === "intl" && <span className="text-[17px] sm:text-[21px]">BHub Network</span>}
        {edition === "cy" && <span className="text-[17px] sm:text-[21px]">BusinessHub<span className="italic font-semibold">.cy</span></span>}
        {edition === "gr" && (
          <span className="flex flex-col">
            <span className="text-[16px] sm:text-[19px]">BusinessHub</span>
            <span className="mt-0.5 font-sans text-[9px] font-semibold uppercase tracking-[0.42em]">{lang === "en" ? "Greece" : "Ελλάδα"}</span>
          </span>
        )}
      </span>
    </span>
  );
}
