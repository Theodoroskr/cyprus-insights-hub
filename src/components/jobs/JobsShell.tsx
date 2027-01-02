import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { saveSiteLang } from "@/lib/siteLang";
import type { Lang } from "@/lib/jobs";

/** Page frame for every Jobs screen, with the reading-language switch. */
export function JobsShell({ lang, children, preview }: { lang: Lang; children: ReactNode; preview?: boolean }) {
  const [params, setParams] = useSearchParams();
  const change = (next: Lang) => {
    saveSiteLang(next);
    if (params.has("lang")) { const p = new URLSearchParams(params); p.delete("lang"); setParams(p, { replace: true }); }
  };
  return (
    <div className="min-h-screen bg-background broadsheet-reader" lang={lang}>
      <TopNavigation onSearch={() => {}} lang={lang} />
      {preview && <p role="status" className="bg-muted border-b border-border text-center text-xs py-2 px-4">{lang === "el" ? "Προεπισκόπηση: η σελίδα δεν είναι ακόμη δημόσια." : "Preview: this page is not public yet."}</p>}
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex justify-end gap-3 text-xs mb-2" role="group" aria-label={lang === "el" ? "Γλώσσα" : "Language"}>
          {(["en", "el"] as const).map((x) => <button key={x} type="button" aria-pressed={lang === x} onClick={() => change(x)} className={lang === x ? "font-bold underline" : "text-muted-foreground hover:text-foreground"}>{x === "en" ? "English" : "Ελληνικά"}</button>)}
        </div>
        {children}
      </main>
      <Footer />
    </div>
  );
}
