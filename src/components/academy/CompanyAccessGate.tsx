import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Lock, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { LoginModal } from "@/components/auth/LoginModal";
import { useCompanyAccess } from "@/hooks/useCompanyAccess";
import { isCompanyEmail } from "@/lib/companyEmail";
import { briefingSignupRow } from "@/lib/briefingSignup";

const T = {
  title: { en: "Register with your company email to continue", el: "Εγγραφείτε με το εταιρικό σας email για να συνεχίσετε" },
  why: { en: "Full lessons and the interactive business tools are free for verified company accounts. One account opens both.", el: "Τα πλήρη μαθήματα και τα διαδραστικά εργαλεία είναι δωρεάν για επαληθευμένους εταιρικούς λογαριασμούς. Ένας λογαριασμός για όλα." },
  personal: { en: "Please use your company email. Personal and temporary email addresses can't be used.", el: "Χρησιμοποιήστε το εταιρικό σας email. Δεν γίνονται δεκτά προσωπικά ή προσωρινά email." },
};
const schema = z.object({
  company: z.string().trim().min(2).max(160), name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254), password: z.string().min(8).max(72),
});

export function CompanyAccessGate({ lang = "en" }: { lang?: "en" | "el" }) {
  const { user } = useCompanyAccess();
  const [company, setCompany] = useState(""); const [name, setName] = useState("");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [optIn, setOptIn] = useState(false); const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null); const [login, setLogin] = useState(false);
  const back = typeof window !== "undefined" ? window.location.href.split("#")[0] : undefined;
  const el = lang === "el";

  const joinList = async (addr: string) => {
    if (!optIn) return;
    await supabase.from("newsletter_subscribers").insert(briefingSignupRow(addr, { name, company }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCompanyEmail(email)) { toast.error(T.personal[lang]); return; }
    setBusy(true);
    try {
      if (user) {
        const { error } = await supabase.auth.updateUser({ email: email.trim(), data: { company: company.trim() || undefined } }, { emailRedirectTo: back });
        if (error) throw error;
      } else {
        const v = schema.safeParse({ company, name, email, password });
        if (!v.success) { toast.error(el ? "Συμπληρώστε όλα τα πεδία (κωδικός τουλάχιστον 8 χαρακτήρες)." : "Please fill in every field (password at least 8 characters)."); return; }
        const { error } = await supabase.auth.signUp({ email: v.data.email, password: v.data.password, options: { emailRedirectTo: back, data: { full_name: v.data.name, company: v.data.company } } });
        if (error) throw error;
      }
      await joinList(email);
      setSent(email.trim());
    } catch (err) { toast.error((err as Error).message); } finally { setBusy(false); }
  };

  if (sent) return (
    <Card className="border-primary/40"><CardContent className="p-6 space-y-2">
      <p className="font-semibold flex items-center gap-2"><MailCheck className="h-5 w-5 text-primary" aria-hidden />{el ? "Ελέγξτε τα εισερχόμενά σας" : "Check your inbox"}</p>
      <p className="text-sm text-muted-foreground">{el ? `Στείλαμε σύνδεσμο επιβεβαίωσης στο ${sent}. Πατήστε τον για να επιστρέψετε εδώ με πλήρη πρόσβαση.` : `We sent a confirmation link to ${sent}. Click it to come back here with full access.`}</p>
    </CardContent></Card>
  );

  const personalUser = user && !isCompanyEmail(user.email);
  const unconfirmed = user && !personalUser && !user.email_confirmed_at;
  return (
    <Card className="border-primary/40" data-testid="company-access-gate"><CardContent className="p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-serif font-semibold flex items-center gap-2"><Lock className="h-5 w-5 text-primary" aria-hidden />{T.title[lang]}</h2>
        <p className="text-sm text-muted-foreground">{T.why[lang]}</p>
      </div>
      {unconfirmed ? <p className="text-sm">{el ? "Επιβεβαιώστε το email σας από τον σύνδεσμο που σας στείλαμε και ανανεώστε τη σελίδα." : "Confirm your email with the link we sent you, then reload this page."}</p> : (
      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
        {personalUser && <p className="sm:col-span-2 text-sm rounded-md bg-muted p-3">{el ? `Είστε συνδεδεμένοι ως ${user.email}. Προσθέστε το εταιρικό σας email· θα σας στείλουμε σύνδεσμο επιβεβαίωσης.` : `You're signed in as ${user.email}. Add your company email and we'll send a confirmation link.`}</p>}
        <div className="space-y-1"><Label htmlFor="ca-company">{el ? "Όνομα εταιρείας" : "Company name"}</Label>
          <div className="relative"><Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden /><Input id="ca-company" className="pl-9" value={company} onChange={(e) => setCompany(e.target.value)} required={!user} maxLength={160} /></div></div>
        {!user && <div className="space-y-1"><Label htmlFor="ca-name">{el ? "Ονοματεπώνυμο" : "Your name"}</Label><Input id="ca-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} /></div>}
        <div className="space-y-1"><Label htmlFor="ca-email">{el ? "Εταιρικό email" : "Company email"}</Label><Input id="ca-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} placeholder="name@yourcompany.com" /></div>
        {!user && <div className="space-y-1"><Label htmlFor="ca-pass">{el ? "Κωδικός" : "Password"}</Label><Input id="ca-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></div>}
        <label className="sm:col-span-2 flex items-start gap-2 text-sm"><Checkbox checked={optIn} onCheckedChange={(v) => setOptIn(v === true)} aria-label="Email updates" className="mt-0.5" />
          <span>{el ? "Θέλω να λαμβάνω την εβδομαδιαία ενημέρωση του BusinessHub (προαιρετικό)." : "Send me the weekly BusinessHub business briefing (optional)."}</span></label>
        <p className="sm:col-span-2 text-xs text-muted-foreground">{el ? "Η πρόσβαση δεν εξαρτάται από την ενημέρωση. " : "Access doesn't depend on the briefing. "}<Link to="/privacy" className="underline">{el ? "Πολιτική απορρήτου" : "Privacy notice"}</Link></p>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={busy}>{busy ? "…" : user ? (el ? "Επιβεβαίωση εταιρικού email" : "Verify company email") : (el ? "Δημιουργία δωρεάν λογαριασμού" : "Create free company account")}</Button>
          {!user && <button type="button" className="text-sm underline" onClick={() => setLogin(true)}>{el ? "Έχετε λογαριασμό; Σύνδεση" : "Already registered? Sign in"}</button>}
        </div>
      </form>)}
      <LoginModal isOpen={login} onClose={() => setLogin(false)} defaultTab="login" />
    </CardContent></Card>
  );
}
