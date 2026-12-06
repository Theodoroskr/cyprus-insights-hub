import { NoIndex } from "@/components/NoIndex";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { Award, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AcademyCrumbs, LangSwitch } from "@/components/academy/AcademyChrome";
import { CertificateShare } from "@/components/academy/CertificateShare";
import { useAuth } from "@/contexts/AuthContext";
import { useAcademyLang } from "@/lib/academy";
import { certificatePath, type CertificateInfo } from "@/lib/certificate";

export default function CertificatePage() {
  const { code = "" } = useParams();
  const [lang, setLang] = useAcademyLang();
  const { user } = useAuth();
  const el = lang === "el";
  const q = useQuery({
    queryKey: ["academy-certificate", code],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_certificate", { _code: code });
      if (error) throw error;
      return ((data ?? [])[0] ?? null) as CertificateInfo | null;
    },
  });
  const mine = useQuery({
    queryKey: ["academy-my-certificate", code, user?.id], enabled: !!user,
    queryFn: async () => { const { data } = await supabase.from("academy_certificates").select("id").eq("code", code.toUpperCase()).maybeSingle(); return !!data; },
  });
  const c = q.data;
  const date = c ? new Date(c.issued_at).toLocaleDateString(el ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  return (
    <div className="min-h-screen bg-background">
      <TopNavigation onSearch={() => {}} />
      <SEOHead title={c ? `${c.display_name} — ${c.title_en} certificate | BusinessHub Academy` : "Certificate | BusinessHub Academy"}
        description={c ? `${c.display_name} completed "${c.title_en}" at the BusinessHub Academy (${c.lessons} lessons).` : "BusinessHub Academy certificate of completion."}
        path={certificatePath(code)} image="/images/academy-certificate-share.png" />
      <main className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><AcademyCrumbs lang={lang} items={[{ label: el ? "Βεβαίωση" : "Certificate" }]} /><LangSwitch lang={lang} setLang={setLang} /></div>
        {q.isLoading ? <p className="text-muted-foreground">Loading…</p> : q.isError ? <p className="text-destructive">{el ? "Δεν ήταν δυνατή η φόρτωση." : "Couldn't load this certificate."}</p> : !c ? (
          <Card><NoIndex /><CardContent className="p-6 space-y-3"><p>{el ? "Δεν βρέθηκε βεβαίωση με αυτόν τον αριθμό." : "No certificate with this number was found."}</p>
            <Button asChild variant="outline"><Link to="/financial-literacy/academy">{el ? "Στην Ακαδημία" : "Go to the Academy"}</Link></Button></CardContent></Card>
        ) : <>
          <section className="rounded-xl border-[10px] border-double border-primary/70 bg-card p-8 md:p-12 text-center space-y-3" aria-label={el ? "Βεβαίωση" : "Certificate"}>
            <Award className="mx-auto h-12 w-12 text-primary" aria-hidden />
            <p className="text-xs font-semibold tracking-widest text-primary">{el ? "ΑΚΑΔΗΜΙΑ BUSINESSHUB" : "BUSINESSHUB ACADEMY"}</p>
            <h1 className="text-3xl md:text-4xl font-serif font-bold">{el ? "Βεβαίωση ολοκλήρωσης" : "Certificate of completion"}</h1>
            <p className="text-muted-foreground">{el ? "Βεβαιώνεται ότι" : "This certifies that"}</p>
            <p className="text-3xl font-serif font-bold">{c.display_name}</p>
            {c.company && <p className="text-muted-foreground">{c.company}</p>}
            <p className="text-muted-foreground">{el ? "ολοκλήρωσε το πρόγραμμα" : "has completed the programme"}</p>
            <p className="text-2xl font-serif font-semibold text-primary"><Link to={`/financial-literacy/academy/${c.programme_slug}`} className="hover:underline">{el ? c.title_el : c.title_en}</Link></p>
            <p className="text-sm text-muted-foreground">{c.lessons} {el ? "μαθήματα" : "lessons"} · ~{c.minutes} min · {date}</p>
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5"><ShieldCheck className="h-4 w-4" aria-hidden />{el ? "Αριθμός βεβαίωσης" : "Certificate no."} {c.code}</p>
          </section>
          <p className="text-xs text-muted-foreground">{el ? "Βεβαίωση ολοκλήρωσης δωρεάν εκπαιδευτικού προγράμματος. Δεν αποτελεί επαγγελματικό προσόν ή πιστοποίηση." : "Certificate of completion of a free educational programme. Not a professional qualification or accreditation."}</p>
          {mine.data ? <CertificateShare cert={c} lang={lang} /> : (
            <Card><CardContent className="p-5 flex flex-wrap items-center justify-between gap-3"><p className="font-medium">{el ? "Κερδίστε κι εσείς τη δική σας βεβαίωση — δωρεάν." : "Earn your own certificate — free."}</p>
              <Button asChild><Link to={`/financial-literacy/academy/${c.programme_slug}`}>{el ? "Ξεκινήστε το πρόγραμμα" : "Start this programme"}</Link></Button></CardContent></Card>
          )}
        </>}
      </main>
      <Footer />
    </div>
  );
}
