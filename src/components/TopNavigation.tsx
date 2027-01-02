import { WHOISWHO_PUBLIC } from "@/lib/featureFlags";
import { grHref } from "@/lib/edition";
import { cyprusHome, currentHost, intlHome, useNetworkEdition } from "@/lib/networkEditions";
import { BrandLockup } from "@/components/brand/BrandLockup";
import { EditionSwitcher } from "@/components/brand/EditionSwitcher";
import { NetworkHomeLink } from "@/components/brand/NetworkHomeLink";
import { NewsTicker } from "@/components/NewsTicker";
import { showNewsTicker } from "@/lib/readingPages";
import { UtilityBar } from "@/components/UtilityBar";
import { PinSiteLang, saveSiteLang, uiText, useSiteLang } from "@/lib/siteLang";
import { forwardRef, useEffect, useState, type AnchorHTMLAttributes } from "react";
import { OPEN_MENU_EVENT } from "@/components/mobile/MobileTabBar";
import { InstallAppButton } from "@/components/mobile/InstallAppButton";
import { Link, useLocation } from "react-router-dom";
import { Search, Menu, X, User, PenTool, ChevronDown } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { editionMenuSection, editionNav, visibleMenuSections } from "@/config/siteSections";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useJobEditions } from "@/hooks/useJobs";
import { jobsHref } from "@/lib/jobs";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { LoginModal } from "@/components/auth/LoginModal";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TopNavigationProps {
  onSearch: (query: string) => void;
  /** Reading language of the page, for the edition switcher labels (Greece pages can be Greek). */
  lang?: "en" | "el";
  /** True on pages whose own masthead carries the brand, so the top bar shows no nameplate. */
  hideBrand?: boolean;
}

const grHome = () => grHref("/greece");

/** A menu link: inside the site it navigates in place, an address on another domain opens normally. */
const NavAnchor = forwardRef<HTMLAnchorElement, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string }>(
  ({ href, children, ...rest }, ref) => /^https?:/.test(href)
    ? <a ref={ref} href={href} {...rest}>{children}</a>
    : <Link ref={ref} to={href} {...rest}>{children}</Link>,
);
NavAnchor.displayName = "NavAnchor";

export function TopNavigation({ onSearch, lang: langProp, hideBrand }: TopNavigationProps) {
  const siteLang = useSiteLang();
  const lang = langProp ?? siteLang;
  const t = (label: string) => uiText(label, lang);
  const edition = useNetworkEdition();
  const host = currentHost();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, signOut } = useAuth();

  const { data: isAdmin } = useQuery({
    queryKey: ["admin-check", user?.id],
    queryFn: async () => {
      if (!user) return false;
      const { data } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      return !!data;
    },
    enabled: !!user,
  });

  useEffect(() => {
    const open = () => setIsMobileMenuOpen(true);
    window.addEventListener(OPEN_MENU_EVENT, open);
    return () => window.removeEventListener(OPEN_MENU_EVENT, open);
  }, []);

  // Each edition shows its own top links; the Menu drawer lists that edition's links first.
  const tl = <T extends { label: string; children?: { label: string; href: string }[] }>(i: T): T => ({ ...i, label: t(i.label), ...(i.children ? { children: i.children.map((c) => ({ ...c, label: t(c.label) })) } : {}) });
  const visibleNav = editionNav(edition, lang, host).map(tl);
  // Jobs joins the menu country by country, once an admin launches it.
  const jobEditions = useJobEditions().data;
  const jobLinks = [...(jobEditions?.cy?.public_enabled ? [{ label: "Jobs", href: jobsHref("cy") }] : []), ...(jobEditions?.gr?.public_enabled ? [{ label: "Jobs in Greece", href: jobsHref("gr") }] : [])];
  const ownSection = editionMenuSection(edition, lang, host);
  const menuSections = [...(ownSection ? [ownSection] : []), ...(jobLinks.length ? [{ title: "Jobs", links: jobLinks }] : []), ...visibleMenuSections(WHOISWHO_PUBLIC)].map((sec) => ({ title: t(sec.title), links: sec.links.map(tl) }));
  const home = edition === "intl" ? intlHome(host) : edition === "gr" ? { href: grHome(), external: false } : cyprusHome(host);

  /** A link is current when its page is open; shortcuts to a block of one page (#…) and other domains never are. */
  const opens = (href: string) => {
    if (/^https?:/.test(href) || href.includes("#")) return false;
    const path = href.split("?")[0];
    if (path === "/" || path === "/greece") return location.pathname === path;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };
  const isActive = (href: string, children?: { href: string }[]) => opens(href) || !!children?.some((c) => opens(c.href));

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setSearchQuery("");
    }
    onSearch(searchQuery);
  };

  return (
    <>
      {langProp && <PinSiteLang lang={langProp} />}
      {showNewsTicker(location.pathname) && <NewsTicker />}
      <UtilityBar />
      {/* BHub Network strip: the network name and the edition switcher only — the hubs live in the footer */}
      <div className="bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] text-[10px] tracking-[0.15em] uppercase font-sans border-b-[3px] border-double border-[hsl(var(--ink))]">
        <div className="container mx-auto px-4 flex items-center justify-between h-7">
          {hideBrand ? <span aria-hidden /> : <NetworkHomeLink className="font-bold hover:underline" />}
          <div className="flex items-center gap-3 ml-auto sm:ml-0">
            <EditionSwitcher lang={lang} tone="print" />
            <div role="group" aria-label="Site language" className="flex items-center gap-1 border-l border-[hsl(var(--ink)/0.3)] pl-3">
              {(["en", "el"] as const).map((l) => (
                <button key={l} type="button" aria-pressed={lang === l} onClick={() => {
                  saveSiteLang(l);
                  const q = new URLSearchParams(location.search); q.set("lang", l);
                  navigate({ pathname: location.pathname, search: `?${q}`, hash: location.hash }, { replace: true });
                }} className={lang === l ? "font-bold underline decoration-2 underline-offset-4" : "text-[hsl(var(--ink)/0.6)] hover:text-[hsl(var(--ink))]"}>{l.toUpperCase()}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <header aria-label={t("Site header")} className="sticky top-0 z-50 bg-[hsl(var(--newsprint)/0.97)] backdrop-blur-sm border-b-[3px] border-double border-[hsl(var(--ink))] text-[hsl(var(--ink))]">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            {/* Menu — every section, grouped */}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 gap-1.5 text-xs font-semibold uppercase tracking-wider"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label={t("Open menu with all sections")}
              aria-haspopup="dialog"
              aria-expanded={isMobileMenuOpen}
            >
              <Menu className="h-5 w-5" aria-hidden /><span className="hidden xl:inline">{t("Menu")}</span>
            </Button>
            {/* Logo — editorial masthead style; skipped where the page's own nameplate already carries the brand */}
            {!hideBrand && (
              <NavAnchor href={home.href} className="flex items-center shrink-0">
                <span className="sr-only">{edition === "intl" ? "BHub Network" : edition === "gr" ? "BusinessHub Ελλάδα" : "BusinessHub.cy"}</span>
                <BrandLockup edition={edition} lang={langProp} />
              </NavAnchor>
            )}
            </div>

          {/* Desktop Navigation — clean horizontal links */}
          <nav lang={lang} aria-label={t("Main sections")} className="hidden lg:flex items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {visibleNav.map((item, i) => item.children ? (
              <DropdownMenu key={item.label}>
                <DropdownMenuTrigger
                  className={`inline-flex items-center gap-0.5 px-1.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors outline-none
                    ${isActive(item.href, item.children) ? "text-[hsl(var(--ink))] underline decoration-2 underline-offset-[6px]" : "text-[hsl(var(--ink)/0.7)] hover:text-[hsl(var(--ink))] hover:underline underline-offset-[6px]"}
                    ${i > 0 ? "border-l border-[hsl(var(--ink)/0.3)]" : ""}`}
                >
                  {item.label}<ChevronDown className="h-3 w-3" aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="rounded-none border-[hsl(var(--ink))] bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] shadow-none font-serif">
                  {item.children.map((c) => (
                    <DropdownMenuItem key={c.href} asChild><NavAnchor href={c.href}>{c.label}</NavAnchor></DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <NavAnchor
                key={item.label}
                href={item.href}
                className={`
                  px-1.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors
                  ${isActive(item.href)
                    ? "text-[hsl(var(--ink))] underline decoration-2 underline-offset-[6px]" : "text-[hsl(var(--ink)/0.7)] hover:text-[hsl(var(--ink))] hover:underline underline-offset-[6px]"
                  }
                  ${i > 0 ? "border-l border-[hsl(var(--ink)/0.3)]" : ""}
                `}
              >
                {item.label}
              </NavAnchor>
            ))}
          </nav>

          {/* Search & Actions */}
          <div className="flex items-center gap-1">
            {isSearchOpen ? (
              <form onSubmit={handleSearch} className="flex items-center gap-2 animate-slide-in-right">
                <Input
                  type="search"
                  placeholder={t("Search news, people, grants...")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 h-8 text-sm rounded-none border-foreground/20"
                  autoFocus
                  aria-label={t("Search")}
                />
                <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsSearchOpen(false)} aria-label={t("Close search")}>
                  <X className="h-4 w-4" aria-hidden />
                </Button>
              </form>
            ) : (
              <>
                <Button variant="ghost" size="icon" className="h-8 w-8 hidden sm:flex" onClick={() => setIsSearchOpen(true)} aria-label={t("Search")} aria-expanded={false}>
                  <Search className="h-4 w-4" aria-hidden />
                </Button>
                <div className="hidden sm:flex">
                  <NotificationDropdown />
                </div>
                {user ? (
                  <>
                    {isAdmin && (
                      <Button asChild variant="ghost" size="icon" className="h-8 w-8" title={t("Editorial dashboard")}>
                        <Link to="/editorial" aria-label={t("Editorial dashboard")}><PenTool className="h-4 w-4" aria-hidden /></Link>
                      </Button>
                    )}
                    <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                      <Link to="/dashboard" aria-label={t("My account")}><User className="h-4 w-4" aria-hidden /></Link>
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-xs font-semibold uppercase tracking-wider"
                    onClick={() => setShowLogin(true)}
                  >
                    {t("Sign In")}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

      </div>
      </header>
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent side="left" className="w-[320px] sm:w-[360px] overflow-y-auto bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] border-r-[3px] border-double border-[hsl(var(--ink))] print-frame-scope">
          <SheetHeader>
            <SheetTitle className="font-serif text-2xl font-black text-left border-b-[3px] border-double border-[hsl(var(--ink))] pb-2">{t("All sections")}</SheetTitle>
          </SheetHeader>
          <form onSubmit={(e) => { handleSearch(e); setIsMobileMenuOpen(false); }} className="mt-4">
            <Input
              type="search"
              placeholder={t("Search news, companies, grants…")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-none border-[hsl(var(--ink))] bg-transparent"
              aria-label={t("Search")}
            />
          </form>
          <div className="mt-4">
            {user ? (
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline" className="flex-1"><Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)}>{t("My account")}</Link></Button>
                <Button size="sm" variant="ghost" onClick={() => { setIsMobileMenuOpen(false); signOut(); }}>{t("Sign out")}</Button>
              </div>
            ) : (
              <Button size="sm" className="w-full" onClick={() => { setIsMobileMenuOpen(false); setShowLogin(true); }}>{t("Sign In")}</Button>
            )}
            <div className="mt-2"><InstallAppButton onDone={() => setIsMobileMenuOpen(false)} /></div>
            <p className="mt-5 mb-2 text-[11px] font-sans font-semibold uppercase tracking-[0.18em] text-[hsl(var(--ink)/0.7)]">{lang === "el" ? "Έκδοση" : "Edition"}</p>
            <EditionSwitcher tone="print" lang={lang} onPick={() => setIsMobileMenuOpen(false)} />
          </div>
          <nav className="mt-6 space-y-6" aria-label={t("All sections")}>
            {menuSections.map((section) => (
              <div key={section.title}>
                <p className="text-[11px] font-sans font-bold uppercase tracking-[0.18em] text-[hsl(var(--ink))] mb-2 pb-1 border-b border-[hsl(var(--ink)/0.4)]">{section.title}</p>
                <ul className="divide-y divide-dotted divide-[hsl(var(--ink)/0.35)]">
                  {section.links.map((l) => (
                    <li key={l.href}>
                      <NavAnchor
                        href={l.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`block py-1.5 font-serif text-[17px] transition-colors ${location.pathname === l.href ? "font-bold underline underline-offset-4" : "hover:underline underline-offset-4"}`}
                      >
                        {l.label}
                      </NavAnchor>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {isAdmin && (
              <Link to="/editorial" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2 text-sm font-semibold text-foreground hover:text-secondary">
                <PenTool className="h-3.5 w-3.5" /> {t("Editorial dashboard")}
              </Link>
            )}
          </nav>
        </SheetContent>
      </Sheet>
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
    </>
  );
}
