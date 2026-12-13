import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CLOSING_SOON_DAYS, STATUS_LABEL, deadlineStatus, type Lang } from "@/lib/opportunities";
import { NOTICE_SOURCES, noticeSource, type NoticeSource } from "@/lib/opportunitySources";

type Row = { id: string; source: NoticeSource; title: string; title_en: string | null; title_el: string | null; buyer: string | null; country: string | null; deadline_at: string | null; value_eur: number | null; official_url: string };

/** TED, ΕΣΠΑ, World Bank and EBRD notices on the Greece funding page; public official data, source filter in ?source=. */
export function OfficialNotices({ lang, closingOnly }: { lang: Lang; closingOnly: boolean }) {
  const el = lang === "el";
  const [params, setParams] = useSearchParams();
  const source = noticeSource(params.get("source"));
  const [limit, setLimit] = useState(30);
  const { data, isLoading } = useQuery({
    queryKey: ["opportunity-notices", source, closingOnly, limit],
    queryFn: async () => {
      let q = supabase.from("opportunity_notices").select("id,source,title,title_en,title_el,buyer,country,deadline_at,value_eur,official_url", { count: "exact" }).gt("deadline_at", new Date().toISOString());
      if (closingOnly) q = q.lte("deadline_at", new Date(Date.now() + CLOSING_SOON_DAYS * 86_400_000).toISOString());
      if (source) q = q.eq("source", source);
      const { data, error, count } = await q.order("deadline_at").range(0, limit - 1);
      if (error) throw error;
      return { rows: (data ?? []) as Row[], count: count ?? 0 };
    },
  });
  const today = new Date().toISOString().slice(0, 10);
  const pick = (k: string) => setParams((p) => { const n = new URLSearchParams(p); if (k) n.set("source", k); else n.delete("source"); return n; });
  const date = (d: string | null) => (d ? new Date(d).toLocaleDateString(el ? "el-GR" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Athens" }) : "—");
  return <section className="mt-10" data-testid="official-notices">
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-foreground pb-1 mb-3">
      <h2 className="font-serif text-xl font-bold">{el ? "Διαγωνισμοί & προσκλήσεις: TED, ΕΣΠΑ, Παγκόσμια Τράπεζα, EBRD" : "Tenders & calls: TED, ΕΣΠΑ, World Bank, EBRD"}</h2>
      <AdminAdd lang={lang} />
    </div>
    <div className="flex flex-wrap gap-2 mb-3">
      <Button size="sm" variant={!source ? "default" : "outline"} onClick={() => pick("")}>{el ? "Όλες οι πηγές" : "All sources"}</Button>
      {(Object.keys(NOTICE_SOURCES) as NoticeSource[]).map((k) => <Button key={k} size="sm" variant={source === k ? "default" : "outline"} onClick={() => pick(k)}>{NOTICE_SOURCES[k].name[lang]}</Button>)}
    </div>
    {source && <p className="text-xs text-muted-foreground mb-2">{NOTICE_SOURCES[source].note[lang]}</p>}
    {isLoading ? <div className="h-32 bg-muted animate-pulse rounded" /> : !data?.rows.length
      ? <p className="border border-dashed border-border p-6 text-sm text-muted-foreground">{el ? "Δεν υπάρχουν ανοιχτές καταχωρίσεις για αυτή την πηγή." : "No open entries from this source right now."}</p>
      : <ul className="divide-y divide-border">{data.rows.map((n) => { const title = el ? n.title_el ?? n.title : n.title_en ?? n.title; const s = deadlineStatus({ deadline_date: n.deadline_at?.slice(0, 10) }, today); return <li key={n.id} className="py-3">
        <div className="flex flex-wrap gap-1.5 mb-1"><Badge variant="outline" className="text-[10px]">{NOTICE_SOURCES[n.source].name[lang]}</Badge>
          <Badge variant={s === "closing_soon" ? "destructive" : "secondary"} className="text-[10px]">{STATUS_LABEL[s][lang]}</Badge></div>
        <a href={n.official_url} target="_blank" rel="noopener noreferrer" className="font-serif font-semibold hover:underline line-clamp-2">{title} <ExternalLink className="inline h-3 w-3" /></a>
        <p className="text-xs text-muted-foreground mt-1">{[n.buyer, n.source === "worldbank" ? n.country : null].filter(Boolean).join(" · ")} · {el ? "Προθεσμία" : "Deadline"} {date(n.deadline_at)}{n.value_eur ? ` · €${Math.round(n.value_eur).toLocaleString(el ? "el-GR" : "en-GB")}` : ""}</p>
      </li>; })}</ul>}
    {(data?.count ?? 0) > limit && <Button variant="outline" className="mt-3" onClick={() => setLimit(limit + 30)}>{el ? "Περισσότερα" : "Show more"}</Button>}
    <p className="text-xs text-muted-foreground mt-4">{el ? "Πηγές: TED (Υπηρεσία Εκδόσεων ΕΕ) και Παγκόσμια Τράπεζα, ενημέρωση καθημερινά. Οι προσκλήσεις ΕΣΠΑ και EBRD καταχωρίζονται από τη σύνταξη. Ελέγχετε πάντα την επίσημη ανακοίνωση." : "Sources: TED (EU Publications Office) and the World Bank, updated daily. ΕΣΠΑ and EBRD entries are added by our editors. Always check the official notice."}</p>
  </section>;
}

/** Admins add ΕΣΠΑ / EBRD entries by hand: those sites block automated access. */
function AdminAdd({ lang }: { lang: Lang }) {
  const { user } = useAuth(); const { isAdmin } = useIsAdmin(); const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ source: "espa" as "espa" | "ebrd", title: "", buyer: "", deadline: "", url: "" });
  if (!user || !isAdmin) return null;
  const save = async () => {
    if (!f.title.trim() || !f.deadline || !/^https:\/\//.test(f.url)) { toast.error("Title, deadline and an https official link are required"); return; }
    const greek = /[\u0370-\u03ff]/.test(f.title);
    const { error } = await supabase.from("opportunity_notices").insert({ source: f.source, reference: f.url, title: f.title.trim(), title_el: greek ? f.title.trim() : null, title_en: greek ? null : f.title.trim(),
      buyer: f.buyer.trim() || null, country: f.source === "espa" ? "GR" : null, deadline_at: new Date(`${f.deadline}T23:59:00+02:00`).toISOString(), official_url: f.url.trim(), origin: "manual" });
    if (error) toast.error(error.message); else { toast.success("Added"); setOpen(false); qc.invalidateQueries({ queryKey: ["opportunity-notices"] }); }
  };
  return <>
    <Button size="sm" variant="outline" onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-1" />{lang === "el" ? "Προσθήκη ΕΣΠΑ / EBRD" : "Add ΕΣΠΑ / EBRD call"}</Button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>Add an official call</DialogTitle></DialogHeader>
      <div className="space-y-2">
        <div className="flex gap-2">{(["espa", "ebrd"] as const).map((s) => <Button key={s} size="sm" variant={f.source === s ? "default" : "outline"} onClick={() => setF({ ...f, source: s })}>{NOTICE_SOURCES[s].name.en}</Button>)}</div>
        <Input aria-label="Title" placeholder="Title (as published)" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <Input aria-label="Issuer" placeholder="Issuer / buyer" value={f.buyer} onChange={(e) => setF({ ...f, buyer: e.target.value })} />
        <Input aria-label="Deadline" type="date" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} />
        <Input aria-label="Official link" placeholder="https://… official page" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} />
        <Button onClick={save}>Save</Button>
      </div>
    </DialogContent></Dialog>
  </>;
}
