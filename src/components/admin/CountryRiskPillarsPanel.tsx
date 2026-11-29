import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Form = Record<string, string>;
const FIELDS: [string, string][] = [
  ["eu_high_risk", "EU high-risk (yes / no / blank)"], ["eu_as_of", "EU list date (YYYY-MM-DD)"], ["eu_source_url", "EU source link"],
  ["sanctions_level", "Sanctions (none / targeted / comprehensive / blank)"], ["sanctions_programmes", "Programmes (comma separated, e.g. EU, UN, OFAC)"],
  ["sanctions_as_of", "Sanctions checked (YYYY-MM-DD)"], ["sanctions_source_url", "Sanctions source link"],
  ["basel_score", "Basel score (0–10)"], ["basel_rank", "Basel rank"], ["basel_total", "Basel countries ranked"], ["basel_edition", "Basel edition (e.g. Dec 2025)"], ["basel_source_url", "Basel source link"],
];

/** Editors enter the EU, sanctions and Basel pillars by hand from the official source; blank stays "Not yet verified". */
export function CountryRiskPillarsPanel() {
  const qc = useQueryClient();
  const [iso, setIso] = useState("CYP");
  const [f, setF] = useState<Form>({});
  const { data: countries = [] } = useQuery({
    queryKey: ["crp-countries"],
    queryFn: async () => (await supabase.from("cpi_results").select("country_iso3, country_name").eq("status", "published").order("country_name")).data ?? [],
  });
  const uniq = [...new Map(countries.map((c) => [c.country_iso3, c])).values()];
  const { data: row } = useQuery({
    queryKey: ["crp-row", iso],
    queryFn: async () => (await supabase.from("country_risk_pillars").select("*").eq("country_iso3", iso).maybeSingle()).data,
  });
  useEffect(() => {
    const r = (row ?? {}) as Record<string, unknown>;
    setF(Object.fromEntries(FIELDS.map(([k]) => {
      const v = r[k];
      return [k, v == null ? "" : Array.isArray(v) ? v.join(", ") : typeof v === "boolean" ? (v ? "yes" : "no") : String(v)];
    })));
  }, [row, iso]);
  const save = useMutation({
    mutationFn: async () => {
      const n = (k: string) => (f[k]?.trim() ? Number(f[k]) : null);
      const s = (k: string) => f[k]?.trim() || null;
      const eu = s("eu_high_risk");
      const lvl = s("sanctions_level");
      if (eu && !["yes", "no"].includes(eu)) throw new Error("EU high-risk must be yes, no or blank");
      if (lvl && !["none", "targeted", "comprehensive"].includes(lvl)) throw new Error("Sanctions must be none, targeted, comprehensive or blank");
      const { error } = await supabase.from("country_risk_pillars").upsert({
        country_iso3: iso, eu_high_risk: eu == null ? null : eu === "yes", eu_as_of: s("eu_as_of"), eu_source_url: s("eu_source_url"),
        sanctions_level: lvl, sanctions_programmes: (f.sanctions_programmes ?? "").split(",").map((x) => x.trim()).filter(Boolean),
        sanctions_as_of: s("sanctions_as_of"), sanctions_source_url: s("sanctions_source_url"),
        basel_score: n("basel_score"), basel_rank: n("basel_rank"), basel_total: n("basel_total"), basel_edition: s("basel_edition"), basel_source_url: s("basel_source_url"),
      });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Saved"); qc.invalidateQueries({ queryKey: ["crp-row", iso] }); qc.invalidateQueries({ queryKey: ["country-risk"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <section className="border border-border bg-card p-4 mt-6">
      <h3 className="font-semibold mb-1">Country risk profiles — hand-checked pillars</h3>
      <p className="text-xs text-muted-foreground mb-3">FATF and CPI update by themselves. Enter EU high-risk, sanctions and Basel values only from the official source, with its date. Blank shows "Not yet verified".</p>
      <select aria-label="Country" value={iso} onChange={(e) => setIso(e.target.value)} className="border border-input bg-background h-9 px-2 text-sm mb-3">
        {uniq.map((c) => <option key={c.country_iso3} value={c.country_iso3}>{c.country_name}</option>)}
      </select>
      <div className="grid md:grid-cols-2 gap-2">
        {FIELDS.map(([k, label]) => (
          <label key={k} className="text-xs text-muted-foreground">{label}
            <Input value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="h-8 rounded-none" />
          </label>
        ))}
      </div>
      <Button className="mt-3 rounded-none" onClick={() => save.mutate()} disabled={save.isPending}>Save</Button>
    </section>
  );
}
