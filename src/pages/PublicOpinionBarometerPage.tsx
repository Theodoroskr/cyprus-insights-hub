import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginModal } from "@/components/auth/LoginModal";
import { AnswerChart } from "@/components/barometer/AnswerChart";
import { CyprusInNumbers } from "@/components/barometer/CyprusInNumbers";
import { ConsumerSentiment } from "@/components/barometer/ConsumerSentiment";
import { BAROMETER_PATH, T, fmtDate, type Answer, type Lang } from "@/lib/barometer";

export default function PublicOpinionBarometerPage() {
  const [params, setParams] = useSearchParams();
  const lang: Lang = params.get("lang") === "el" ? "el" : "en";
  const t = T[lang];
  const { user } = useAuth();
  const [modal, setModal] = useState<"login" | "register" | null>(null);
  const pick = (en?: string | null, el?: string | null) => (lang === "el" ? el || en : en || el) ?? "";

  const { data: surveys = [], isLoading } = useQuery({
    queryKey: ["barometer-public"],
    queryFn: async () => (await supabase.rpc("get_barometer_public")).data ?? [],
  });
  const selectedSlug = params.get("survey") ?? surveys[0]?.slug;
  const s = surveys.find((x) => x.slug === selectedSlug) ?? surveys[0];
  const chart = s?.chart as { question_en: string; question_el: string; answers: Answer[]; base: number | null } | null;

  const { data: full } = useQuery({
    queryKey: ["barometer-full", s?.slug, user?.id],
    enabled: !!user && !!s,
    queryFn: async () => {
      const { data: row } = await supabase.from("barometer_surveys").select("id, report_en, report_el").eq("slug", s!.slug).maybeSingle();
      if (!row) return null;
      const { data: qs } = await supabase.from("barometer_questions").select("*").eq("survey_id", row.id).order("sort_order");
      return { ...row, questions: qs ?? [] };
    },
  });

  const setLang = (l: Lang) => { const p = new URLSearchParams(params); p.set("lang", l); setParams(p, { replace: true }); };
  const choose = (slug: string) => { const p = new URLSearchParams(params); p.set("survey", slug); setParams(p); };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={t.title} description={t.intro} />
      <TopNavigation onSearch={() => {}} />
      <main className="container mx-auto max-w-4xl px-4 py-8 space-y-8">
        <div className="flex justify-end gap-2 text-sm">
          <button className={lang === "en" ? "font-semibold underline" : ""} onClick={() => setLang("en")}>English</button>
          <span>·</span>
          <button className={lang === "el" ? "font-semibold underline" : ""} onClick={() => setLang("el")}>Ελληνικά</button>
        </div>
        <header className="space-y-3">
          <h1 className="font-serif text-3xl md:text-4xl font-bold">{t.title}</h1>
          <p className="text-muted-foreground text-lg">{t.intro}</p>
        </header>

        {!isLoading && !s && (
          <Card><CardContent className="py-6 space-y-3">
            <p>{t.pending}</p>
            <Link to="/economy" className="text-primary underline font-semibold">{t.econ} →</Link>
          </CardContent></Card>
        )}

        <ConsumerSentiment lang={lang} />

        <CyprusInNumbers lang={lang} />

        {s && (
          <>
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold">{t.results}</h2>
              <h3 className="text-xl font-semibold">{pick(s.title_en, s.title_el)}</h3>
              <p className="text-sm text-muted-foreground">{t.credit} {s.research_credit} · {fmtDate(s.published_at, lang)}</p>
              <p>{pick(s.summary_en, s.summary_el)}</p>
              <div className="prose prose-sm max-w-none"><ReactMarkdown remarkPlugins={[remarkGfm]}>{pick(s.headline_en, s.headline_el)}</ReactMarkdown></div>
              {chart && (
                <Card><CardHeader><CardTitle className="text-base">{pick(chart.question_en, chart.question_el)}</CardTitle>
                  {chart.base != null && <p className="text-xs text-muted-foreground">{t.base}: {chart.base}</p>}</CardHeader>
                  <CardContent><AnswerChart answers={chart.answers} lang={lang} /></CardContent></Card>
              )}
            </section>

            <section className="space-y-2 border-t pt-6">
              <h2 className="font-serif text-xl font-semibold">{t.method}</h2>
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">{t.responses}</dt><dd>{s.responses ?? "—"}</dd></div>
                <div><dt className="text-muted-foreground">{t.fieldwork}</dt><dd>{fmtDate(s.fieldwork_start, lang)} – {fmtDate(s.fieldwork_end, lang)}</dd></div>
                <div><dt className="text-muted-foreground">{t.recruited}</dt><dd>{s.recruitment_source}</dd></div>
                <div><dt className="text-muted-foreground">{t.collection}</dt><dd>{pick(s.method_en, s.method_el)}</dd></div>
              </dl>
              <p className="text-sm">{pick(s.methodology_en, s.methodology_el)}</p>
              <p className="text-sm"><strong>{t.limits}:</strong> {pick(s.limitations_en, s.limitations_el)}</p>
            </section>

            <section className="border-t pt-6 space-y-4">
              {!user ? (
                <div className="text-center space-y-2 border p-6">
                  <Button onClick={() => setModal("register")}>{t.register}</Button>
                  <div><button className="text-sm underline" onClick={() => setModal("login")}>{t.signin}</button></div>
                </div>
              ) : full ? (
                <div className="space-y-6">
                  <h2 className="font-serif text-xl font-semibold">{t.full}</h2>
                  <div className="prose max-w-none"><ReactMarkdown remarkPlugins={[remarkGfm]}>{pick(full.report_en, full.report_el)}</ReactMarkdown></div>
                  <h3 className="font-semibold">{t.questions}</h3>
                  {full.questions.map((q) => (
                    <Card key={q.id}><CardHeader><CardTitle className="text-base">{pick(q.question_en, q.question_el)}</CardTitle>
                      {q.base != null && <p className="text-xs text-muted-foreground">{t.base}: {q.base}</p>}</CardHeader>
                      <CardContent><AnswerChart answers={q.answers as Answer[]} lang={lang} /></CardContent></Card>
                  ))}
                </div>
              ) : null}
            </section>

            {surveys.length > 1 && (
              <section className="border-t pt-6">
                <h2 className="font-serif text-xl font-semibold mb-3">{t.archive}</h2>
                <ul className="space-y-2">{surveys.filter((x) => x.slug !== s.slug).map((x) => (
                  <li key={x.slug}><button className="underline text-left" onClick={() => choose(x.slug)}>{pick(x.title_en, x.title_el)}</button>
                    <span className="text-xs text-muted-foreground"> · {x.responses} {t.responses.toLowerCase()} · {fmtDate(x.fieldwork_end, lang)}</span></li>
                ))}</ul>
              </section>
            )}
          </>
        )}

        <section className="border-t pt-6 text-sm text-muted-foreground space-y-1">
          <p>{t.econNote}</p>
          <Link to="/economy" className="text-primary underline">{t.econ} →</Link>
        </section>
      </main>
      <Footer />
      {modal && <LoginModal isOpen onClose={() => setModal(null)} defaultTab={modal} />}
    </div>
  );
}
