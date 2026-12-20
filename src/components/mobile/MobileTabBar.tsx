import { useUiText } from "@/lib/siteLang";
import { Link, useLocation } from "react-router-dom";
import { Home, Newspaper, Building2, Search, Menu } from "lucide-react";

export const OPEN_MENU_EVENT = "bh:open-menu";

const TABS = [
  { label: "Home", href: "/", icon: Home },
  { label: "News", href: "/news", icon: Newspaper },
  { label: "Directory", href: "/directory", icon: Building2 },
  { label: "Search", href: "/search", icon: Search },
];

/** App-style bottom bar on phones; Menu opens the full section drawer in TopNavigation. */
export function MobileTabBar() {
  const t = useUiText();
  const { pathname } = useLocation();
  if (pathname.startsWith("/editorial")) return null;
  const active = (h: string) => (h === "/" ? pathname === "/" : pathname.startsWith(h));
  const cls = (on: boolean) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide `;
  return (
    <>
      <div className="h-16 md:hidden" aria-hidden />
      <nav
        aria-label={t("App navigation")}
        className="fixed inset-x-0 bottom-0 z-50 flex border-t-[3px] border-double border-[hsl(var(--ink))] bg-[hsl(var(--newsprint)/0.97)] text-[hsl(var(--ink))] backdrop-blur-sm md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {TABS.map(({ label, href, icon: Icon }) => (
          <Link key={href} to={href} className={cls(active(href))} aria-current={active(href) ? "page" : undefined}>
            <Icon className="h-5 w-5" aria-hidden />
            {t(label)}
          </Link>
        ))}
        <button type="button" className={cls(false)} aria-haspopup="dialog" aria-label={t("Open menu with all sections")} onClick={() => window.dispatchEvent(new Event(OPEN_MENU_EVENT))}>
          <Menu className="h-5 w-5" aria-hidden />
          {t("Menu")}
        </button>
      </nav>
    </>
  );
}
