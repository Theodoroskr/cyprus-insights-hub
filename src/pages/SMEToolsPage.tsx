import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, MailCheck, MousePointerClick, ShieldCheck, UserPlus } from "lucide-react";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { BusinessTool, TOOLS, type ToolId } from "@/components/sme/BusinessTools";
import { CompanyAccessGate } from "@/components/academy/CompanyAccessGate";
import { useCompanyAccess } from "@/hooks/useCompanyAccess";
import heroImg from "@/assets/academy/tools-hero.jpg";
import runwayImg from "@/assets/academy/tool-runway.jpg";
import lateImg from "@/assets/academy/tool-late-payment.jpg";
import fundingImg from "@/assets/academy/tool-funding.jpg";

const IMAGES: Record<ToolId, string> = { "cash-flow-runway": runwayImg, "late-payment-impact": lateImg, "funding-readiness": fundingImg };
const STEPS = [
  { icon: MousePointerClick, title: "Pick a tool", text: "Choose the question you want answered." },
  { icon: UserPlus, title: "Register free", text: "One company-email account opens every tool and lesson." },
  { icon: CheckCircle2, title: "Get your answer", text: "Instant results, plus the lesson that explains them." },
];

export default function SMEToolsPage() {
  const { hasAccess, loading } = useCompanyAccess();
  const go = hasAccess ? "#tools" : "#register";
  return (
    <div className="min-h-screen bg-background">
      <TopNavigation onSearch={() => {}} />
      <SEOHead title="Free Business Finance Tools — Cash Runway, Late Payments, Funding Readiness" description="Free calculators for small and medium businesses: cash flow runway, the cost of late-paying customers and a funding readiness checklist, in EUR, GBP or USD." path="/sme/tools" />
      <main>
        <section className="relative overflow-hidden">
          <img src={heroImg} alt="Business owner reviewing cash flow charts on a laptop" width={1536} height={768} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/10" />
          <div className="relative container mx-auto px-4 py-14 md:py-20 max-w-5xl text-background space-y-4">
            <span className="inline-block rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">Free · No card needed</span>
            <h1 className="text-3xl md:text-5xl font-serif font-bold max-w-2xl">Know your numbers in two minutes</h1>
            <p className="text-lg max-w-xl opacity-90">Three practical calculators for business owners: how long your cash lasts, what late payers cost you, and whether you're ready for funding.</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={go} className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90">{hasAccess ? "Open the tools" : "Start free"}<ArrowRight className="h-4 w-4" /></a>
              <Link to="/financial-literacy/academy" className="inline-flex items-center rounded-md border border-background/60 px-5 py-3 font-medium hover:bg-background/10">Browse the Academy</Link>
            </div>
            <p className="flex items-center gap-1.5 text-xs opacity-80"><ShieldCheck className="h-4 w-4" />Nothing you type into the tools is stored.</p>
          </div>
        </section>

        <div className="container mx-auto px-4 py-10 max-w-5xl space-y-10">
          <ol className="grid sm:grid-cols-3 gap-4" aria-label="How it works">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3 rounded-xl border bg-card p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><s.icon className="h-5 w-5" /></span>
                <div><p className="font-semibold">{i + 1}. {s.title}</p><p className="text-sm text-muted-foreground">{s.text}</p></div>
              </li>
            ))}
          </ol>

          <nav aria-label="Tools" className="grid sm:grid-cols-3 gap-4">
            {TOOLS.map((t) => (
              <a key={t.id} href={hasAccess ? `#${t.id}` : "#register"} className="group overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg">
                <div className="aspect-[16/10] overflow-hidden"><img src={IMAGES[t.id]} alt="" loading="lazy" width={1024} height={640} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                <div className="p-4 space-y-1"><span className="font-serif text-lg font-semibold block">{t.title}</span><span className="text-sm text-muted-foreground block">{t.intro}</span>
                  <span className="inline-flex items-center gap-1 pt-1 text-sm font-medium text-primary">{hasAccess ? "Use this tool" : "Unlock free"}<ArrowRight className="h-4 w-4" /></span></div>
              </a>
            ))}
          </nav>

          {loading ? <p className="text-muted-foreground">Loading…</p> : hasAccess ? (
            <section id="tools" className="space-y-6 scroll-mt-24">{TOOLS.map((t) => <BusinessTool key={t.id} id={t.id} />)}</section>
          ) : (
            <section id="register" className="grid md:grid-cols-5 gap-6 items-start scroll-mt-24">
              <div className="md:col-span-2 space-y-3 rounded-xl bg-muted/50 p-5">
                <h2 className="font-serif text-2xl font-bold">What you get, free</h2>
                <ul className="space-y-2 text-sm">
                  {["All three business calculators", "44 short Academy lessons, including AML basics", "Optional weekly Cyprus business briefing by email"].map((x) => (
                    <li key={x} className="flex gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 text-primary shrink-0" />{x}</li>
                  ))}
                </ul>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><MailCheck className="h-4 w-4" />We'll send one confirmation email. Unsubscribe any time.</p>
              </div>
              <div className="md:col-span-3"><CompanyAccessGate /></div>
            </section>
          )}
          <p className="text-sm text-muted-foreground">Each tool links to a short lesson in the <Link to="/financial-literacy/academy/financial-literacy-for-entrepreneurs" className="underline">Financial Literacy for Entrepreneurs</Link> programme.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
