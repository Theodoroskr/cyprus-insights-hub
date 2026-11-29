import { Link } from "react-router-dom";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { BusinessTool, TOOLS } from "@/components/sme/BusinessTools";
import { CompanyAccessGate } from "@/components/academy/CompanyAccessGate";
import { useCompanyAccess } from "@/hooks/useCompanyAccess";

export default function SMEToolsPage() {
  const { hasAccess, loading } = useCompanyAccess();
  return (
    <div className="min-h-screen bg-background">
      <TopNavigation onSearch={() => {}} />
      <SEOHead title="Free Business Finance Tools — Cash Runway, Late Payments, Funding Readiness" description="Free calculators for small and medium businesses: cash flow runway, the cost of late-paying customers and a funding readiness checklist, in EUR, GBP or USD." path="/sme/tools" />
      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-serif font-bold">Business finance tools</h1>
          <p className="text-lg text-muted-foreground">Three practical tools for business owners, each linked to a short lesson in the <Link to="/financial-literacy/academy/financial-literacy-for-entrepreneurs" className="underline">Financial Literacy for Entrepreneurs</Link> programme. Nothing you type is stored.</p>
        </header>
        <nav aria-label="Tools" className="grid sm:grid-cols-3 gap-3">
          {TOOLS.map((t) => <a key={t.id} href={`#${t.id}`} className="rounded-lg border p-4 hover:bg-muted/50"><span className="font-semibold block">{t.title}</span><span className="text-sm text-muted-foreground">{t.intro}</span></a>)}
        </nav>
        {loading ? <p className="text-muted-foreground">Loading…</p> : hasAccess ? TOOLS.map((t) => <BusinessTool key={t.id} id={t.id} />) : <CompanyAccessGate />}
      </main>
      <Footer />
    </div>
  );
}
