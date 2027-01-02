import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useJobAccess } from "@/hooks/useJobs";
import { useSiteLang } from "@/lib/siteLang";
import { EDITION_NAME, type JobEdition } from "@/lib/jobs";
import { euro } from "@/lib/marketplace";
import type { CheckoutRequest } from "@/lib/marketplaceCart";

const NAME = { standard: { en: "Standard listing", el: "Απλή αγγελία" }, featured: { en: "Featured listing", el: "Προβεβλημένη αγγελία" }, pack5: { en: "Five standard listings", el: "Πέντε απλές αγγελίες" } };

/** Marketplace Jobs products: only what an admin has priced and put on sale. */
export function JobProducts({ onAdd }: { onAdd: (r: CheckoutRequest, cents: number) => void }) {
  const lang = useSiteLang(), t = (en: string, el: string) => (lang === "el" ? el : en), { access } = useJobAccess();
  const [company, setCompany] = useState("");
  const employer = access.employers.find((e) => e.id === company) ?? access.employers[0];
  const { data: products = [] } = useQuery({ queryKey: ["mp-job-products"], queryFn: async () => (await supabase.from("job_products").select("*").eq("active", true).not("price_cents", "is", null).order("edition").order("price_cents")).data ?? [] });
  return (
    <div data-testid="job-products" className="space-y-5">
      <p>{t("Every vacancy is reviewed by an editor before it is published and runs for 30 days, or until its application deadline if that is earlier.", "Κάθε αγγελία ελέγχεται από τη σύνταξη πριν δημοσιευθεί και διαρκεί 30 ημέρες ή έως την προθεσμία αίτησης, αν είναι νωρίτερα.")}</p>
      {!products.length && <p className="border border-dashed border-border p-6">{t("Paid job listings are not on sale yet.", "Οι αγγελίες επί πληρωμή δεν διατίθενται ακόμη.")} <Link className="underline" to="/jobs/employer">{t("Open My Jobs", "Άνοιγμα των αγγελιών μου")}</Link></p>}
      {access.employers.length > 1 && <select aria-label={t("Company", "Εταιρεία")} className="h-10 border border-input bg-background px-3" value={employer?.id} onChange={(e) => setCompany(e.target.value)}>{access.employers.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>}
      <div className="grid md:grid-cols-3 gap-4">{products.map((p) => { const name = `${NAME[p.kind as keyof typeof NAME][lang]} · ${EDITION_NAME[p.edition as JobEdition][lang]}`; return (
        <div key={`${p.edition}-${p.kind}`} className="border border-border p-5 flex flex-col gap-3"><h3 className="font-serif text-xl font-bold">{name}</h3><p className="text-3xl font-serif">{euro(p.price_cents!)}</p>
          {employer ? <Button onClick={() => onAdd({ kind: "jobs", employerId: employer.id, edition: p.edition as JobEdition, product: p.kind as "standard" | "featured" | "pack5", title: name }, p.price_cents!)}>{t("Add to cart", "Προσθήκη στο καλάθι")}</Button> : <Button asChild variant="outline"><Link to="/jobs/employer">{t("Set up your company first", "Δημιουργήστε πρώτα την εταιρεία σας")}</Link></Button>}</div>); })}</div>
    </div>
  );
}
