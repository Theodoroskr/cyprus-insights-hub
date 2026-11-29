import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { missingForPublish } from "@/lib/barometer";

const TEXT: [string, string, boolean][] = [
  ["title_en", "Title (EN)", false], ["title_el", "Title (EL)", false],
  ["summary_en", "Public summary (EN)", true], ["summary_el", "Public summary (EL)", true],
  ["headline_en", "Headline findings (EN, Markdown)", true], ["headline_el", "Headline findings (EL, Markdown)", true],
  ["report_en", "Full report (EN, Markdown)", true], ["report_el", "Full report (EL, Markdown)", true],
  ["methodology_en", "Methodology (EN)", true], ["methodology_el", "Methodology (EL)", true],
  ["limitations_en", "Limitations (EN)", true], ["limitations_el", "Limitations (EL)", true],
  ["method_en", "Collection method (EN)", false], ["method_el", "Collection method (EL)", false],
  ["recruitment_source", "Recruitment source", false], ["research_credit", "Research credit", false],
];

export function BarometerPanel() {
  const qc = useQueryClient();
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState<any>(null);
  const [qs, setQs] = useState<any[]>([]);
  const list = useQuery({ queryKey: ["admin-barometer"], queryFn: async () => (await supabase.from("barometer_surveys").select("id, title_en, status").order("created_at")).data ?? [] });
  useEffect(() => {
    if (!sel) return;
    (async () => {
      setForm((await supabase.from("barometer_surveys").select("*").eq("id", sel).single()).data);
      setQs((await supabase.from("barometer_questions").select("*").eq("survey_id", sel).order("sort_order")).data ?? []);
    })();
  }, [sel]);
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const setQ = (i: number, k: string, v: any) => setQs((a) => a.map((q, j) => (j === i ? { ...q, [k]: v } : q)));

  const save = async (status?: "draft" | "published") => {
    const { id, created_at, updated_at, published_at, ...rest } = form;
    for (const [i, q] of qs.entries()) {
      const row = { ...q, survey_id: id, sort_order: i };
      const { error } = await supabase.from("barometer_questions").upsert(row);
      if (error) return toast.error(error.message);
    }
    const { error } = await supabase.from("barometer_surveys").update({ ...rest, status: status ?? form.status, responses: rest.responses === "" ? null : rest.responses }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(status === "published" ? "Published" : "Saved");
    qc.invalidateQueries({ queryKey: ["admin-barometer"] }); qc.invalidateQueries({ queryKey: ["barometer-public"] });
    setSel(null); setTimeout(() => setSel(id), 0);
  };
  const create = async () => {
    const { data, error } = await supabase.from("barometer_surveys").insert({ slug: `survey-${Date.now()}`, title_en: "New survey" }).select("id").single();
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-barometer"] }); setSel(data.id);
  };
  const removeQ = async (i: number) => { if (qs[i].id) await supabase.from("barometer_questions").delete().eq("id", qs[i].id); setQs((a) => a.filter((_, j) => j !== i)); };
  const missing = form ? missingForPublish(form, qs.map((q) => ({ ...q, answers: Array.isArray(q.answers) ? q.answers : [] }))) : [];

  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">Public Opinion Barometer surveys</CardTitle>
        <p className="text-sm text-muted-foreground">Drafts are visible to admins only. Enter aggregate results only — no respondent records.</p>
        <Button size="sm" className="w-fit" onClick={create}>New survey</Button></CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">{(list.data ?? []).map((s) => (
          <Button key={s.id} size="sm" variant={sel === s.id ? "default" : "outline"} onClick={() => setSel(s.id)}>
            {s.title_en} <Badge variant="secondary" className="ml-2">{s.status}</Badge></Button>))}</div>
        {form && (
          <div className="space-y-3 border-t pt-3">
            <div className="grid gap-2 sm:grid-cols-3">
              <label className="text-xs">Slug<Input value={form.slug} onChange={(e) => set("slug", e.target.value)} /></label>
              <label className="text-xs">Fieldwork start<Input type="date" value={form.fieldwork_start ?? ""} onChange={(e) => set("fieldwork_start", e.target.value || null)} /></label>
              <label className="text-xs">Fieldwork end<Input type="date" value={form.fieldwork_end ?? ""} onChange={(e) => set("fieldwork_end", e.target.value || null)} /></label>
              <label className="text-xs">Responses<Input type="number" value={form.responses ?? ""} onChange={(e) => set("responses", e.target.value === "" ? null : Number(e.target.value))} /></label>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">{TEXT.map(([k, l, multi]) => (
              <label key={k} className="text-xs">{l}{multi ? <Textarea rows={3} value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} /> : <Input value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} />}</label>))}</div>
            <h4 className="font-semibold text-sm">Questions (answers as one line each: English label | Greek label | percentage)</h4>
            {qs.map((q, i) => (
              <div key={q.id ?? i} className="border p-2 space-y-2">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input placeholder="Question (EN)" value={q.question_en} onChange={(e) => setQ(i, "question_en", e.target.value)} />
                  <Input placeholder="Question (EL)" value={q.question_el} onChange={(e) => setQ(i, "question_el", e.target.value)} />
                </div>
                <Textarea rows={3} value={(q.answers ?? []).map((a: any) => `${a.label_en} | ${a.label_el} | ${a.value}`).join("\n")}
                  onChange={(e) => setQ(i, "answers", e.target.value.split("\n").filter(Boolean).map((l) => { const [a, b, c] = l.split("|").map((x) => x.trim()); return { label_en: a ?? "", label_el: b ?? "", value: Number(c) || 0 }; }))} />
                <div className="flex items-center gap-3 text-xs">
                  <span>Base</span><Input className="w-24" type="number" value={q.base ?? ""} onChange={(e) => setQ(i, "base", e.target.value === "" ? null : Number(e.target.value))} />
                  <Switch checked={q.is_public_chart} onCheckedChange={(v) => setQs((a) => a.map((x, j) => ({ ...x, is_public_chart: j === i ? v : v ? false : x.is_public_chart })))} /> Public chart
                  <Button size="sm" variant="ghost" onClick={() => removeQ(i)}>Remove</Button>
                </div>
              </div>))}
            <Button size="sm" variant="outline" onClick={() => setQs((a) => [...a, { question_en: "", question_el: "", answers: [], base: null, is_public_chart: false }])}>Add question</Button>
            <div className="flex items-center gap-2 text-sm"><Switch checked={form.results_verified} onCheckedChange={(v) => set("results_verified", v)} /> Results verified</div>
            {missing.length > 0 && <p className="text-xs text-muted-foreground">Needed before publishing: {missing.join(", ")}</p>}
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => save()}>Save draft</Button>
              {form.status === "published"
                ? <Button size="sm" variant="destructive" onClick={() => save("draft")}>Unpublish</Button>
                : <Button size="sm" disabled={missing.length > 0} onClick={() => save("published")}>Publish</Button>}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
