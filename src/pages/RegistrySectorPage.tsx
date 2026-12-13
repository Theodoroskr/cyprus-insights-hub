import { useQuery } from "@tanstack/react-query";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { Building2 } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { SEOHead } from "@/components/SEOHead";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DIRECTORY_SECTORS, directorySector, sectorPath, sectorSeo, sectorNacePattern, sectorPage, sectorSearchPattern } from "@/lib/directorySectors";
import { pageRange, pageCount } from "@/lib/directorySearch";
import NotFound from "./NotFound";

const FIELDS = "id,slug,company_name,city,registration_no,activity_description,cysec_licensed,cysec_license_type,cysec_license_number,cysec_status,cbc_supervised,cbc_license_type,cbc_license_number,cbc_status";
const DISTRICTS = ["Nicosia", "Limassol", "Larnaca", "Paphos", "Famagusta"];
export default function RegistrySectorPage() {
  const { sectorSlug } = useParams();
  const sector = directorySector(sectorSlug);
  const [params, setParams] = useSearchParams();
  const [input, setInput] = useState(params.get("q") || "");
  const q = (params.get("q") || "").trim();
  const district = DISTRICTS.find((d) => d.toLowerCase() === params.get("district")) || "";
  const regulator = ["cysec", "cbc"].includes(params.get("regulator") || "") ? params.get("regulator")! : "";
  const page = sectorPage(params.get("page"));
  const result = useQuery({
    queryKey: ["directory-sector", sector?.slug, q, district, regulator, page],
    enabled: !!sector,
    queryFn: async () => {
      let query = supabase.from("directory_companies").select(FIELDS, { count: "exact" }).like("nace_code", sectorNacePattern(sector!));
      if (q) query = query.ilike("company_name", sectorSearchPattern(q));
      if (district) query = query.eq("city_slug", district.toLowerCase());
      if (regulator === "cysec") query = query.eq("cysec_licensed", true);
      if (regulator === "cbc") query = query.eq("cbc_supervised", true);
      const [from, to] = pageRange(page);
      const { data, count, error } = await query.order("company_name").order("id").range(from, to);
      if (error) throw error;
      return { companies: data || [], total: count || 0 };
    },
  });
  if (!sector) return <NotFound />;
  const seo = sectorSeo(sector), path = sectorPath(sector);
  const total = result.data?.total || 0, pages = pageCount(total);
  const change = (key: string, value: string) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    value ? next.set(key, value) : next.delete(key);
    if (key !== "page") next.delete("page");
    return next;
  });
  return <div className="min-h-screen bg-background select-none" onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
    <SEOHead title={seo.title} description={seo.description} path={path} breadcrumbs={[{ name: "Home", href: "/" }, { name: "Cyprus Business Directory", href: "/directory" }, { name: sector.label, href: path }]} />
    {(q || district || regulator || page > 1) && <Helmet><meta name="robots" content="noindex, follow" /></Helmet>}
    <TopNavigation onSearch={() => {}} />
    <main className="container mx-auto px-4 py-8 max-w-6xl">
      <Link to="/directory" className="text-sm text-secondary underline">← Cyprus Business Directory</Link>
      <header className="border-b-4 border-double border-foreground pb-6 mt-5">
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Cyprus Edition · Company directory · NACE {sector.code}</p>
        <h1 className="font-serif text-3xl md:text-4xl font-bold">{sector.label} Companies in Cyprus</h1>
        <p className="mt-4 max-w-3xl text-muted-foreground">{seo.intro}</p>
      </header>
      <form className="grid md:grid-cols-[1fr_auto_auto_auto] gap-3 py-6" onSubmit={(e) => { e.preventDefault(); change("q", input.trim()); }}>
        <Input aria-label="Company name" placeholder="Search company name…" value={input} onChange={(e) => setInput(e.target.value)} />
        <label className="flex items-center gap-2 text-sm">District<select aria-label="District" className="h-10 border border-input bg-background px-2" value={district.toLowerCase()} onChange={(e) => change("district", e.target.value)}><option value="">All districts</option>{DISTRICTS.map((d) => <option key={d} value={d.toLowerCase()}>{d}</option>)}</select></label>
        <label className="flex items-center gap-2 text-sm">Licence<select aria-label="Licence" className="h-10 border border-input bg-background px-2" value={regulator} onChange={(e) => change("regulator", e.target.value)}><option value="">All companies</option><option value="cysec">CySEC licensed</option><option value="cbc">Central Bank supervised</option></select></label>
        <Button type="submit">Search</Button>
      </form>
      <p className="text-sm text-muted-foreground mb-5">Sector classification is not a licence. Only companies with recorded regulatory details show those details below. Confirm current status with the official regulator.</p>
      <section aria-label="Sector companies" aria-live="polite">
        {result.isLoading ? <p>Loading companies…</p> : result.isError ? <div role="alert"><p>Company records could not be loaded. Please try again.</p><Button variant="outline" onClick={() => result.refetch()}>Try again</Button></div> : <>
          <h2 className="font-serif text-xl border-b border-border pb-3">{total.toLocaleString()} companies found</h2>
          {result.data?.companies.map((c) => <article key={c.id} className="py-5 border-b border-border">
            <h3 className="font-serif text-lg font-bold"><Link className="hover:underline" to={`/directory/company/${c.slug || c.id}`}><Building2 className="inline h-4 w-4 mr-2" />{c.company_name}</Link></h3>
            <p className="text-sm text-muted-foreground mt-1">{[c.city, c.registration_no && `Registration ${c.registration_no}`].filter(Boolean).join(" · ")}</p>
            {c.activity_description && <p className="text-sm mt-2">{c.activity_description}</p>}
            {(c.cysec_licensed || c.cysec_status) && <p className="text-sm mt-2"><strong>{c.cysec_licensed ? "CySEC licence" : "Former CySEC licence"}:</strong> {[c.cysec_license_type, c.cysec_license_number, c.cysec_status].filter(Boolean).join(" · ") || "See company profile"}</p>}
            {(c.cbc_supervised || c.cbc_status) && <p className="text-sm mt-2"><strong>{c.cbc_supervised ? "Central Bank of Cyprus authorisation" : "Former Central Bank authorisation"}:</strong> {[c.cbc_license_type, c.cbc_license_number, c.cbc_status].filter(Boolean).join(" · ") || "See company profile"}</p>}
          </article>)}
          {!result.data?.companies.length && <p className="py-8">No companies match these filters. Try another district or remove the licence filter.</p>}
          {pages > 1 && <nav aria-label="Company result pages" className="flex items-center justify-between gap-3 mt-6"><Button variant="outline" disabled={page <= 1} onClick={() => change("page", String(page - 1))}>Previous</Button><p className="text-sm">Page {page} of {pages.toLocaleString()}</p><Button variant="outline" disabled={page >= pages} onClick={() => change("page", String(page + 1))}>Next</Button></nav>}
        </>}
      </section>
      <aside className="mt-8 border-y border-border py-5">
        <h2 className="font-serif text-xl mb-3">Check Cyprus company licences</h2>
        <p className="text-sm mb-3">CySEC regulates investment services and other authorised financial activities. The Central Bank of Cyprus supervises credit institutions, payment institutions and electronic money institutions. Not every company in this sector needs either authorisation.</p>
        <div className="flex flex-wrap gap-4 text-sm text-secondary underline"><Link to="/directory/cysec-licensed-firms">CySEC-licensed firms</Link><a href="https://www.cysec.gov.cy/en-GB/entities/" target="_blank" rel="noopener noreferrer">Official CySEC registers</a><a href="https://www.centralbank.cy/en/licensing-supervision" target="_blank" rel="noopener noreferrer">Central Bank licensing and supervision</a></div>
      </aside>
      <nav aria-label="Other company sectors" className="mt-8"><h2 className="font-serif text-xl mb-3">Browse other sectors</h2><div className="flex flex-wrap gap-x-5 gap-y-3">{DIRECTORY_SECTORS.filter((s) => s.slug !== sector.slug).map((s) => <Link className="text-sm text-secondary underline" key={s.slug} to={sectorPath(s)}>{s.label}</Link>)}</div></nav>
    </main><Footer />
  </div>;
}
