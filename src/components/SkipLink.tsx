import { useSiteLang } from "@/lib/siteLang";

/** First stop for keyboard and screen-reader users: jumps past the top bars and menu to the page's main content. */
export function SkipLink() {
  const lang = useSiteLang();
  const skip = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.querySelector<HTMLElement>("main") ?? document.querySelector<HTMLElement>("h1");
    if (!target) return;
    e.preventDefault();
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus();
    target.scrollIntoView();
  };
  return (
    <a
      href="#main-content"
      onClick={skip}
      className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:border-2 focus:border-[hsl(var(--ink))] focus:bg-[hsl(var(--newsprint))] focus:px-4 focus:py-2 focus:font-serif focus:font-bold focus:text-[hsl(var(--ink))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ink))]"
    >
      {lang === "el" ? "Μετάβαση στο κύριο περιεχόμενο" : "Skip to main content"}
    </a>
  );
}
