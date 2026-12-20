import { useUiText } from "@/lib/siteLang";
import { Link } from "react-router-dom";

const linkCls = "hover:underline";

/** Thin top bar with commercial and contributor links (every reader page header). */
export function UtilityBar() {
  const t = useUiText();
  return (
    <div className="bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] text-[10px] uppercase tracking-[0.15em] border-b border-[hsl(var(--ink)/0.3)]">
      <div className="container mx-auto px-4 h-8 flex items-center gap-5 divide-x divide-transparent overflow-x-auto whitespace-nowrap">
        <Link className={`${linkCls} font-bold`} to="/marketplace">{t("Marketplace")}</Link>
        <Link className={linkCls} to="/marketplace?tab=banners">{t("Advertise / Media Kit")}</Link>
        <Link className={linkCls} to="/marketplace?tab=press-release">{t("Submit Press Release")}</Link>
        <a className={linkCls} href="mailto:info@businesshub.cy">{t("Contact")}</a>
        <a className={`${linkCls} ml-auto font-bold`} href="#newsletter">{t("Free Newsletter")}</a>
        <Link className={linkCls} to="/directory">{t("Directory")}</Link>
      </div>
    </div>
  );
}
