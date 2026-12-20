import { useSiteLang } from "@/lib/siteLang";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { currentHost, cyprusHome } from "@/lib/networkEditions";

type Edition = "cy" | "gr" | "intl";

const T = {
  en: {
    newsroom: "Newsroom",
    edition: { cy: "Cyprus Edition", gr: "Greece Edition", intl: "International Edition" },
    desk: "From the Editor's Desk",
    board: "Editorial Board",
    eic: "Editor-in-Chief",
    auto: (n: number) => `Automated note, written from ${n} of today's stories`,
    contact: "Contact the editors",
    standards: "Stories come from named sources and official publications. Automated notes are always labelled, and correction requests go to the editorial desk.",
    preparing: "Today's editorial note is being prepared.",
    services: [
      { title: "Submit a press release", text: "Send company news and supporting documents to the editorial desk.", subject: "Press release" },
      { title: "Request a correction", text: "Tell us what needs checking and include the story link in your message.", subject: "Correction request" },
    ],
    sources: "Official data sources",
    sourcesText: "See the official registers and statistical datasets behind our published figures.",
  },
  el: {
    newsroom: "Σύνταξη",
    edition: { cy: "Κυπριακή Έκδοση", gr: "Έκδοση Ελλάδας", intl: "Διεθνής Έκδοση" },
    desk: "Σημείωμα της Σύνταξης",
    board: "Συντακτική Επιτροπή",
    eic: "Διευθυντής Σύνταξης",
    auto: (n: number) => `Αυτόματο σημείωμα από ${n} σημερινά άρθρα`,
    contact: "Επικοινωνία με τη σύνταξη",
    standards: "Τα άρθρα βασίζονται σε κατονομαζόμενες πηγές και επίσημες δημοσιεύσεις. Τα αυτόματα σημειώματα επισημαίνονται πάντα και τα αιτήματα διόρθωσης διαβιβάζονται στη σύνταξη.",
    preparing: "Το σημερινό σημείωμα της σύνταξης ετοιμάζεται.",
    services: [
      { title: "Υποβολή δελτίου Τύπου", text: "Στείλτε εταιρικά νέα και συνοδευτικό υλικό στη συντακτική ομάδα.", subject: "Δελτίο Τύπου" },
      { title: "Αίτημα διόρθωσης", text: "Πείτε μας τι χρειάζεται έλεγχο και συμπεριλάβετε τον σύνδεσμο του άρθρου.", subject: "Αίτημα διόρθωσης" },
    ],
    sources: "Επίσημες πηγές δεδομένων",
    sourcesText: "Δείτε τα επίσημα μητρώα και τα στατιστικά σύνολα δεδομένων πίσω από τα δημοσιευμένα στοιχεία.",
  },
} as const;

const heading = "font-sans text-[11px] font-bold uppercase tracking-widest border-b-2 border-[hsl(var(--ink))] mb-3 pb-1";

function DeskLink({ title, text, href, external = false }: { title: string; text: string; href: string; external?: boolean }) {
  const content = <>
    <h3 className="font-serif text-lg font-bold leading-tight group-hover:underline underline-offset-4">{title} <span aria-hidden>→</span></h3>
    <p className="font-source-serif text-sm leading-relaxed mt-2 text-[hsl(var(--ink)/0.78)]">{text}</p>
  </>;
  return external
    ? <a href={href} className="group block py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0">{content}</a>
    : <Link to={href} className="group block py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0">{content}</Link>;
}

/** Full-page newsroom: the daily automated note, unnamed editorial board and reader services. */
export function EditorsNote({ edition }: { edition: Edition }) {
  const lang = useSiteLang();
  const location = useLocation();
  const englishParams = new URLSearchParams(location.search);
  englishParams.set("lang", "en");
  const englishNoteHref = `${location.pathname}?${englishParams.toString()}#newsroom`;
  const t = lang === "el" ? T.el : T.en;
  const noteUnavailableInGreek = lang === "el" && edition !== "gr";
  const { data: note } = useQuery({
    queryKey: ["editorial-note", edition],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const { data } = await supabase.from("editorial_notes").select("title,body,note_date,story_ids")
        .eq("edition", edition).eq("status", "published").order("note_date", { ascending: false }).limit(1).maybeSingle();
      return data;
    },
  });
  const date = note ? new Date(note.note_date + "T12:00:00Z").toLocaleDateString(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const home = cyprusHome(currentHost());
  const sources = `${home.href === "/" ? "" : home.href.replace(/\/$/, "")}/open-data`;

  return (
    <section id="newsroom" data-testid="edition-newsroom" aria-labelledby={`newsroom-${edition}`} className="max-w-6xl mx-auto my-12 scroll-mt-24 border-t-4 border-double border-[hsl(var(--ink))] pt-3">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[hsl(var(--ink))] pb-2">
        <h2 id={`newsroom-${edition}`} className="font-serif text-3xl md:text-4xl font-black tracking-tight">{t.newsroom}</h2>
        <p className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] pb-1">{t.edition[edition]}</p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)] border-b border-[hsl(var(--ink))]">
        <article data-testid="editors-note" className="py-5 lg:pr-8 lg:border-r border-[hsl(var(--ink)/0.35)]">
          <h3 className={heading}>{t.desk}</h3>
          {note && noteUnavailableInGreek ? <p className="font-source-serif text-sm">Το σημείωμα αυτής της έκδοσης είναι διαθέσιμο στα αγγλικά. <Link to={englishNoteHref} className="underline">Διαβάστε το στα αγγλικά →</Link></p> : note ? (
            <>
              <h4 className="font-serif text-2xl md:text-3xl font-bold leading-tight mb-3">{note.title}</h4>
              <div className="font-source-serif text-[15px] leading-relaxed space-y-3 md:columns-2 md:gap-8">
                {note.body.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
              </div>
              <p className="mt-3 font-sans text-[10px] uppercase tracking-wider text-[hsl(var(--ink)/0.7)]">{date} · {t.auto(note.story_ids?.length ?? 0)}</p>
            </>
          ) : <p className="font-source-serif italic text-sm">{t.preparing}</p>}
        </article>

        <aside className="py-5 lg:pl-8 border-t lg:border-t-0 border-[hsl(var(--ink)/0.35)]">
          <h3 className={heading}>{t.board}</h3>
          <p className="font-serif text-xl font-bold">{t.eic}</p>
          <p className="font-source-serif text-sm leading-relaxed mt-3 text-[hsl(var(--ink)/0.82)]">{t.standards}</p>
          <p className="font-sans text-xs leading-relaxed mt-4">{t.contact}:<br /><a href="mailto:info@businesshub.cy" className="font-serif text-sm underline underline-offset-4">info@businesshub.cy</a></p>
        </aside>
      </div>

      <div className="grid sm:grid-cols-3 sm:divide-x divide-[hsl(var(--ink)/0.3)] border-b border-[hsl(var(--ink))]">
        {t.services.map((service) => <DeskLink key={service.title} {...service} href={`mailto:info@businesshub.cy?subject=${encodeURIComponent(service.subject)}`} external />)}
        <DeskLink title={t.sources} text={t.sourcesText} href={sources} external={home.external} />
      </div>
    </section>
  );
}
