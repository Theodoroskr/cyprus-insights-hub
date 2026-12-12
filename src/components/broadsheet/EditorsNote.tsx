import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type Edition = "cy" | "gr" | "intl";
const T = {
  en: { desk: "From the Editor's Desk", board: "Editorial Board", eic: "Editor-in-Chief", auto: (n: number) => `Automated note, written from ${n} of today's stories`, contact: "Contact the editors", standards: "Stories come from named sources and official publications. Corrections are published openly." },
  el: { desk: "Σημείωμα της Σύνταξης", board: "Συντακτική Επιτροπή", eic: "Διευθυντής Σύνταξης", auto: (n: number) => `Αυτόματο σημείωμα, από ${n} σημερινά άρθρα`, contact: "Επικοινωνία με τη σύνταξη", standards: "Τα άρθρα προέρχονται από κατονομαζόμενες πηγές και επίσημες δημοσιεύσεις. Οι διορθώσεις δημοσιεύονται ανοιχτά." },
};

/** Daily automated editor's note + editorial board for an edition front page. */
export function EditorsNote({ edition }: { edition: Edition }) {
  const t = edition === "gr" ? T.el : T.en;
  const { data: note } = useQuery({
    queryKey: ["editorial-note", edition],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const { data } = await supabase.from("editorial_notes").select("title,body,note_date,story_ids")
        .eq("edition", edition).eq("status", "published").order("note_date", { ascending: false }).limit(1).maybeSingle();
      return data;
    },
  });
  const date = note ? new Date(note.note_date + "T12:00:00Z").toLocaleDateString(edition === "gr" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  return (
    <section data-testid="editors-note" className="mt-6 grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)] gap-0 border-t-4 border-double border-[hsl(var(--ink))] pt-4">
      <div className="md:pr-6 md:border-r border-[hsl(var(--ink)/0.3)]">
        <p className="font-sans text-[11px] font-bold uppercase tracking-widest border-b-2 border-[hsl(var(--ink))] mb-3 pb-1">{t.desk}</p>
        {note ? (
          <>
            <h2 className="font-serif text-2xl font-bold leading-tight mb-2">{note.title}</h2>
            <div className="font-source-serif text-[15px] leading-relaxed space-y-2 md:columns-2 md:gap-6">
              {note.body.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <p className="mt-2 font-sans text-[10px] uppercase tracking-wider text-[hsl(var(--ink)/0.7)]">{date} · {t.auto(note.story_ids?.length ?? 0)}</p>
          </>
        ) : <p className="font-serif italic text-sm">—</p>}
      </div>
      <aside className="md:pl-6 mt-4 md:mt-0">
        <p className="font-sans text-[11px] font-bold uppercase tracking-widest border-b-2 border-[hsl(var(--ink))] mb-3 pb-1">{t.board}</p>
        <p className="font-serif font-bold">{t.eic}</p>
        <p className="font-source-serif text-sm mt-2 text-[hsl(var(--ink)/0.8)]">{t.standards}</p>
        <p className="font-sans text-xs mt-3">{t.contact}: <a href="mailto:info@businesshub.cy" className="underline">info@businesshub.cy</a></p>
      </aside>
    </section>
  );
}
