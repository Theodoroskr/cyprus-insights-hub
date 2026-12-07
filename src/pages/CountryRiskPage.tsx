import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ExternalLink, Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ComplianceShell } from "@/components/compliance/ComplianceShell";
import { SEOHead } from "@/components/SEOHead";
import { CyprusRiskContext } from "@/components/compliance/CyprusRiskContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  COUNTRY_RISK_PATH, baselLevel, countryRiskPath, cpiLevel, euLevel, fatfLevel, iso2Of, overallLevel, sanctionsLevel, slugify,
  type Lang, type Level, type Pillars,
} from "@/lib/countryRisk";
import NotFound from "./NotFound";

type Cpi = { country_iso3: string; country_name: string; country_name_el: string | null; region: string | null; score: number | null; rank: number | null; rank_tied: boolean };
type Fatf = { release_date: string; label: string; call_for_action_url: string | null; increased_monitoring_url: string | null; fatf_listings: { country_code: string | null; category: string }[] };

const T = {
  en: {
    title: "Country risk profiles", intro: "FATF, EU high-risk list, sanctions programmes, Basel AML Index and Corruption Perceptions Index for every country, each with its source and date.",
    profile: "Risk profile", sub: "Taken from official lists and independent public indices. Each value shows its source and date.",
    fatf: "FATF status", eu: "EU high-risk third country", sanc: "Country sanctions programmes", basel: "Basel AML Index", cpi: "Corruption Perceptions Index",
    notListed: "Not listed", listed: "Listed", grey: "Increased monitoring (grey list)", black: "Call for action (black list)",
    none: "None country-wide (EU / UN / OFAC)", targeted: "Targeted measures", comprehensive: "Comprehensive programme",
    pending: "Not yet verified", rank: "rank", of: "of", levels: { low: "Low", medium: "Medium", high: "High", unknown: "Pending" },
    search: "Search a country", country: "Country", overall: "Highest band", all: "All countries", flagged: "Listed by FATF",
    discTitle: "Public data, not legal advice",
    disc: "Risk indicators and scores are compiled from publicly available lists and independent public indices — FATF, the EU high-risk third-country list, EU / UN / OFAC sanctions programmes, the Basel AML Index and the Transparency International Corruption Perceptions Index. They are provided for general information only, may not reflect the latest position, and do not constitute legal, compliance, financial or investment advice. Anti-money-laundering and sanctions obligations depend on the specific counterparty, its owners and the transaction in question: screen every party against the official lists and take qualified advice before acting.",
    bands: "How bands are set: FATF call for action = High, grey list = Medium. EU list = High. Comprehensive sanctions = High, targeted = Medium. Basel 6.5+ = High, 5–6.49 = Medium. CPI below 40 = High, 40–59 = Medium.",
    alert: "Get an email when this country's FATF, EU or sanctions status changes", email: "Work email", subscribe: "Notify me", briefing: "Also send me the free weekly BusinessHub briefing",
    thanks: "You're on the list. We'll email you when a status changes.", fail: "Could not save. Check the address and try again.",
    back: "All countries", source: "Source",
  },
  el: {
    title: "Προφίλ κινδύνου χωρών", intro: "FATF, λίστα υψηλού κινδύνου της ΕΕ, κυρώσεις, Basel AML Index και Δείκτης Αντίληψης Διαφθοράς για κάθε χώρα, με πηγή και ημερομηνία.",
    profile: "Προφίλ κινδύνου", sub: "Από επίσημες λίστες και ανεξάρτητους δημόσιους δείκτες. Κάθε τιμή δείχνει την πηγή και την ημερομηνία της.",
    fatf: "Καθεστώς FATF", eu: "Τρίτη χώρα υψηλού κινδύνου (ΕΕ)", sanc: "Προγράμματα κυρώσεων χώρας", basel: "Basel AML Index", cpi: "Δείκτης Αντίληψης Διαφθοράς",
    notListed: "Δεν περιλαμβάνεται", listed: "Περιλαμβάνεται", grey: "Αυξημένη παρακολούθηση (γκρίζα λίστα)", black: "Έκκληση για δράση (μαύρη λίστα)",
    none: "Κανένα σε επίπεδο χώρας (ΕΕ / ΟΗΕ / OFAC)", targeted: "Στοχευμένα μέτρα", comprehensive: "Πλήρες πρόγραμμα κυρώσεων",
    pending: "Δεν έχει επαληθευτεί ακόμη", rank: "θέση", of: "από", levels: { low: "Χαμηλός", medium: "Μέτριος", high: "Υψηλός", unknown: "Εκκρεμεί" },
    search: "Αναζήτηση χώρας", country: "Χώρα", overall: "Υψηλότερη βαθμίδα", all: "Όλες οι χώρες", flagged: "Στις λίστες FATF",
    discTitle: "Δημόσια δεδομένα, όχι νομική συμβουλή",
    disc: "Οι δείκτες και οι βαθμολογίες κινδύνου προέρχονται από δημόσιες λίστες και ανεξάρτητους δημόσιους δείκτες — FATF, τη λίστα τρίτων χωρών υψηλού κινδύνου της ΕΕ, προγράμματα κυρώσεων ΕΕ / ΟΗΕ / OFAC, τον Basel AML Index και τον Δείκτη Αντίληψης Διαφθοράς της Διεθνούς Διαφάνειας. Παρέχονται μόνο για γενική ενημέρωση, ενδέχεται να μην αντικατοπτρίζουν την πιο πρόσφατη κατάσταση και δεν αποτελούν νομική, κανονιστική, χρηματοοικονομική ή επενδυτική συμβουλή. Οι υποχρεώσεις για το ξέπλυμα χρήματος και τις κυρώσεις εξαρτώνται από τον συγκεκριμένο αντισυμβαλλόμενο, τους ιδιοκτήτες του και τη συναλλαγή: ελέγχετε κάθε μέρος στις επίσημες λίστες και ζητήστε εξειδικευμένη συμβουλή πριν ενεργήσετε.",
    bands: "Πώς ορίζονται οι βαθμίδες: έκκληση FATF = Υψηλός, γκρίζα λίστα = Μέτριος. Λίστα ΕΕ = Υψηλός. Πλήρεις κυρώσεις = Υψηλός, στοχευμένες = Μέτριος. Basel 6,5+ = Υψηλός, 5–6,49 = Μέτριος. CPI κάτω από 40 = Υψηλός, 40–59 = Μέτριος.",
    alert: "Λάβετε email όταν αλλάξει το καθεστώς FATF, ΕΕ ή κυρώσεων της χώρας", email: "Εταιρικό email", subscribe: "Ειδοποίησέ με", briefing: "Στείλτε μου και το δωρεάν εβδομαδιαίο ενημερωτικό του BusinessHub",
    thanks: "Εγγραφήκατε. Θα σας ενημερώσουμε όταν αλλάξει κάποιο καθεστώς.", fail: "Η αποθήκευση απέτυχε. Ελέγξτε τη διεύθυνση και δοκιμάστε ξανά.",
    back: "Όλες οι χώρες", source: "Πηγή",
  },
};

const BADGE: Record<Level, string> = {
  low: "bg-secondary/10 text-secondary", medium: "bg-accent text-accent-foreground", high: "bg-destructive/10 text-destructive", unknown: "bg-muted text-muted-foreground",
};
const fmtDate = (d: string | null | undefined, lang: Lang) =>
  d ? new Date(d).toLocaleDateString(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

function useRiskData() {
  return useQuery({
    queryKey: ["country-risk"],
    queryFn: async () => {
      const [cpi, fatf, pil] = await Promise.all([
        supabase.from("cpi_editions").select("edition_year, release_date, countries_covered, source_url").eq("status", "published").order("edition_year", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("fatf_releases").select("release_date, label, call_for_action_url, increased_monitoring_url, fatf_listings(country_code, category)").eq("status", "published").order("release_date", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("country_risk_pillars").select("*"),
      ]);
      const edition = cpi.data;
      const results = edition
        ? (await supabase.from("cpi_results").select("country_iso3, country_name, country_name_el, region, score, rank, rank_tied").eq("edition_year", edition.edition_year).eq("status", "published").order("country_name")).data ?? []
        : [];
      return { edition, results: results as Cpi[], fatf: fatf.data as Fatf | null, pillars: (pil.data ?? []) as Pillars[] };
    },
    staleTime: 10 * 60 * 1000,
  });
}

type Row = { c: Cpi; name: string; levels: Record<"fatf" | "eu" | "sanc" | "basel" | "cpi", Level>; fatfCat: string | null; p: Pillars | undefined };

function buildRows(d: NonNullable<ReturnType<typeof useRiskData>["data"]>, lang: Lang): Row[] {
  const byIso2 = new Map((d.fatf?.fatf_listings ?? []).map((l) => [l.country_code, l.category]));
  const pil = new Map(d.pillars.map((p) => [p.country_iso3, p]));
  return d.results.map((c) => {
    const cat = byIso2.get(iso2Of(c.country_iso3) ?? "") ?? null;
    const p = pil.get(c.country_iso3);
    return {
      c, name: lang === "el" && c.country_name_el ? c.country_name_el : c.country_name, fatfCat: cat, p,
      levels: { fatf: fatfLevel(cat, !!d.fatf), eu: euLevel(p?.eu_high_risk ?? null), sanc: sanctionsLevel(p?.sanctions_level ?? null), basel: baselLevel(p?.basel_score ?? null), cpi: cpiLevel(c.score) },
    };
  });
}

function LevelBadge({ level, lang }: { level: Level; lang: Lang }) {
  return <span className={`inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${BADGE[level]}`}>{T[lang].levels[level]}</span>;
}

function Pillar({ level, label, value, source, href, lang }: { level: Level; label: string; value: string; source: string; href?: string | null; lang: Lang }) {
  return (
    <div className="grid grid-cols-[5rem_1fr] gap-3 py-3 border-b border-border last:border-0">
      <div><LevelBadge level={level} lang={lang} /></div>
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="font-semibold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground">
          {href ? <a href={href} target="_blank" rel="noopener noreferrer" className="underline inline-flex items-center gap-1">{source} <ExternalLink className="h-3 w-3" /></a> : source}
        </p>
      </div>
    </div>
  );
}

function Disclaimer({ lang }: { lang: Lang }) {
  return (
    <div className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground space-y-2">
      <p className="font-semibold text-foreground">{T[lang].discTitle}</p>
      <p>{T[lang].disc}</p>
      <p>{T[lang].bands}</p>
    </div>
  );
}

function AlertForm({ iso3, lang }: { iso3: string; lang: Lang }) {
  const t = T[lang];
  const [email, setEmail] = useState("");
  const [brief, setBrief] = useState(false);
  const m = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("country_risk_alerts").insert({ email: email.trim().toLowerCase(), country_iso3: iso3, briefing_opt_in: brief });
      if (error && error.code !== "23505") throw error;
    },
  });
  if (m.isSuccess) return <p className="text-sm text-secondary font-medium">{t.thanks}</p>;
  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
      <p className="text-sm font-semibold flex items-center gap-2"><Bell className="h-4 w-4" />{t.alert}</p>
      <div className="flex gap-2">
        <Input type="email" required aria-label={t.email} placeholder={t.email} value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-none" />
        <Button type="submit" disabled={m.isPending} className="rounded-none">{t.subscribe}</Button>
      </div>
      <label className="flex items-center gap-2 text-xs text-muted-foreground"><Checkbox checked={brief} onCheckedChange={(v) => setBrief(v === true)} />{t.briefing}</label>
      {m.isError && <p className="text-xs text-destructive">{t.fail}</p>}
    </form>
  );
}

function Profile({ row, d, lang }: { row: Row; d: NonNullable<ReturnType<typeof useRiskData>["data"]>; lang: Lang }) {
  const t = T[lang]; const p = row.p; const c = row.c;
  const fatfVal = !d.fatf ? t.pending : !row.fatfCat ? t.notListed : row.fatfCat === "increased_monitoring" ? t.grey : t.black;
  const fatfHref = row.fatfCat === "increased_monitoring" ? d.fatf?.increased_monitoring_url : d.fatf?.call_for_action_url;
  const euVal = p?.eu_high_risk == null ? t.pending : p.eu_high_risk ? t.listed : t.notListed;
  const sancVal = !p?.sanctions_level ? t.pending : t[p.sanctions_level] + (p.sanctions_programmes.length ? ` · ${p.sanctions_programmes.join(", ")}` : "");
  const baselVal = p?.basel_score == null ? t.pending : `${p.basel_score.toFixed(2)} / 10${p.basel_rank ? ` · ${t.rank} ${p.basel_rank}${p.basel_total ? ` ${t.of} ${p.basel_total}` : ""}` : ""}`;
  const cpiVal = c.score == null ? t.pending : `${c.score} / 100${c.rank ? ` · ${t.rank} ${c.rank_tied ? "=" : ""}${c.rank} ${t.of} ${d.edition?.countries_covered ?? d.results.length}` : ""}`;
  return (
    <div className="border border-border bg-card p-5">
      <p className="section-label text-foreground">{t.profile}</p>
      <p className="text-sm text-muted-foreground mb-2">{t.sub}</p>
      <Pillar lang={lang} level={row.levels.fatf} label={t.fatf} value={fatfVal} source={d.fatf ? `FATF · ${fmtDate(d.fatf.release_date, lang)}` : "FATF"} href={fatfHref} />
      <Pillar lang={lang} level={row.levels.eu} label={t.eu} value={euVal} source={`${lang === "el" ? "Λίστα υψηλού κινδύνου ΕΕ" : "EU high-risk list"}${p?.eu_as_of ? ` · ${fmtDate(p.eu_as_of, lang)}` : ""}`} href={p?.eu_source_url} />
      <Pillar lang={lang} level={row.levels.sanc} label={t.sanc} value={sancVal} source={`${lang === "el" ? "Λίστες κυρώσεων" : "Sanctions lists"}${p?.sanctions_as_of ? ` · ${fmtDate(p.sanctions_as_of, lang)}` : ""}`} href={p?.sanctions_source_url} />
      <Pillar lang={lang} level={row.levels.basel} label={t.basel} value={baselVal} source={`Basel AML Index${p?.basel_edition ? ` · ${p.basel_edition}` : ""}`} href={p?.basel_source_url} />
      <Pillar lang={lang} level={row.levels.cpi} label={t.cpi} value={cpiVal} source={`CPI ${d.edition?.edition_year ?? ""}${d.edition?.release_date ? ` · ${fmtDate(d.edition.release_date, lang)}` : ""}`} href={d.edition?.source_url} />
      <Disclaimer lang={lang} />
    </div>
  );
}

export default function CountryRiskPage() {
  const { slug } = useParams();
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") ?? "";
  const only = sp.get("show") === "fatf";
  const { data, isLoading, isError } = useRiskData();
  const lang0: Lang = sp.get("lang") === "el" ? "el" : "en";

  const rowsEn = useMemo(() => (data ? buildRows(data, "en") : []), [data]);
  const match = slug ? rowsEn.find((r) => slugify(r.c.country_name) === slug) : undefined;
  if (slug && data && !match) return <NotFound />;

  const name = match?.c.country_name;
  const seoTitle = name ? `${name} AML & Country Risk Profile — FATF, EU, Sanctions, Basel, CPI` : "Country Risk Profiles — FATF, EU High-Risk, Sanctions, Basel AML, CPI";
  const seoDesc = name
    ? `${name}: FATF status, EU high-risk third-country listing, sanctions programmes, Basel AML Index and Corruption Perceptions Index, each with source and date.`
    : "Free country risk profiles for AML and KYC teams: FATF lists, EU high-risk third countries, sanctions programmes, Basel AML Index and CPI scores.";

  return (
    <ComplianceShell title={match ? (lang0 === "el" && match.c.country_name_el ? match.c.country_name_el : match.c.country_name) : T[lang0].title}>
      {(lang) => {
        const t = T[lang];
        const rows = data ? buildRows(data, lang) : [];
        const row = match ? rows.find((r) => r.c.country_iso3 === match.c.country_iso3) : undefined;
        const s = q.trim().toLowerCase();
        const list = rows.filter((r) => (!s || r.name.toLowerCase().includes(s) || r.c.country_name.toLowerCase().includes(s)) && (!only || r.fatfCat));
        return (
          <>
            <SEOHead title={seoTitle} description={seoDesc} path={slug ? countryRiskPath(name ?? slug) : COUNTRY_RISK_PATH}
              jsonLd={name ? { "@context": "https://schema.org", "@type": "WebPage", name: seoTitle, description: seoDesc, about: { "@type": "Country", name }, isAccessibleForFree: true } : { "@context": "https://schema.org", "@type": "CollectionPage", name: seoTitle, description: seoDesc, isAccessibleForFree: true }}
              breadcrumbs={[{ name: "ComplianceHub", href: "/compliance" }, { name: "Country risk", href: COUNTRY_RISK_PATH }, ...(name ? [{ name, href: countryRiskPath(name) }] : [])]} />
            {isLoading && <p className="text-sm text-muted-foreground py-8">…</p>}
            {isError && <p className="text-sm text-destructive py-8">{t.fail}</p>}
            {data && row && (
              <div className="grid lg:grid-cols-[1fr_20rem] gap-6">
                <div>
                  <Link to={COUNTRY_RISK_PATH} className="text-xs text-secondary underline">← {t.back}</Link>
<div className="h-3" />
                  <Profile row={row} d={data} lang={lang} />
                  {row.c.country_iso3 === "CYP" && <CyprusRiskContext lang={lang} />}
                </div>
                <aside className="border border-border bg-card p-4 h-fit"><AlertForm iso3={row.c.country_iso3} lang={lang} /></aside>
              </div>
            )}
            {data && !slug && (
              <div>
                                <p className="text-muted-foreground mb-4 max-w-3xl">{t.intro}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <Input aria-label={t.search} placeholder={t.search} value={q} className="max-w-xs rounded-none"
                    onChange={(e) => setSp((prev) => { const n = new URLSearchParams(prev); e.target.value ? n.set("q", e.target.value) : n.delete("q"); return n; }, { replace: true })} />
                  <Button variant={only ? "default" : "outline"} className="rounded-none" onClick={() => setSp((prev) => { const n = new URLSearchParams(prev); only ? n.delete("show") : n.set("show", "fatf"); return n; })}>{t.flagged}</Button>
                </div>
                <div className="border border-border overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-[10px] uppercase tracking-wider text-muted-foreground">
                      <tr>{[t.country, "FATF", "EU", lang === "el" ? "Κυρώσεις" : "Sanctions", "Basel", "CPI", t.overall].map((h) => <th key={h} className="text-left px-3 py-2">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {list.map((r) => (
                        <tr key={r.c.country_iso3} className="border-t border-border">
                          <td className="px-3 py-2"><Link to={countryRiskPath(r.c.country_name)} className="font-medium hover:underline">{r.name}</Link></td>
                          {(["fatf", "eu", "sanc", "basel", "cpi"] as const).map((k) => <td key={k} className="px-3 py-2"><LevelBadge level={r.levels[k]} lang={lang} /></td>)}
                          <td className="px-3 py-2"><LevelBadge level={overallLevel(Object.values(r.levels))} lang={lang} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Disclaimer lang={lang} />
              </div>
            )}
          </>
        );
      }}
    </ComplianceShell>
  );
}
