import { useUiText } from "@/lib/siteLang";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Check, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { briefingSignupRow, briefingSignupResult } from "@/lib/briefingSignup";
import { markBriefingSubscribed } from "@/lib/briefingPopup";

const VERTICALS = [
  { id: "compliance", label: "Compliance & AML" },
  { id: "fintech", label: "FinTech & Digital Finance" },
  { id: "regtech", label: "RegTech & ICT Risk" },
  { id: "cyber", label: "Cyber & DORA" },
  { id: "sme", label: "SME & Entrepreneurship" },
  { id: "general", label: "General Business" },
];

export function NewsletterSignup() {
  const t = useUiText();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [selectedVerticals, setSelectedVerticals] = useState<string[]>(["general"]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const toggleVertical = (id: string) => {
    setSelectedVerticals((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    const { error } = await supabase.from("newsletter_subscribers").insert(
      briefingSignupRow(email, { name, company, job_title: jobTitle, verticals: selectedVerticals }),
    );
    setSubmitting(false);
    if (briefingSignupResult(error) === "error") {
      toast.error(t("Something went wrong. Please try again."));
      return;
    }

    markBriefingSubscribed();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <section id="newsletter" className="section-rule">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-xl mx-auto text-center">
            <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="h-6 w-6 text-secondary" />
            </div>
            <h3 className="text-xl font-serif font-bold text-foreground mb-2">{t("You're signed up")}</h3>
            <p className="text-sm text-muted-foreground">
              {t("The free weekly Cyprus business briefing will arrive in your inbox.")}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="newsletter" className="section-rule">
      <div className="container mx-auto px-4 py-10">
        <div className="print-frame print-frame-dark text-primary-foreground py-10 px-6 md:px-10">
          <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-3 mb-2">
              <Mail className="h-5 w-5 text-secondary" />
              <span className="text-[10px] uppercase tracking-[0.15em] font-semibold text-secondary">
                {t("Free weekly briefing")}
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-serif font-bold mb-2">
              {t("The week in Cyprus business, in one email")}
            </h2>
            <p className="text-primary-foreground/70 text-sm mb-6 max-w-lg">
              {t("Curated for business professionals — compliance updates, fintech developments, trade data, and SME opportunities. Free, once a week.")}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Compact row: email + submit */}
              <div className="flex gap-2">
                <Input
                  type="email"
                  required
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/40 rounded-none flex-1"
                />
                {!expanded && (
                  <Button
                    type="button"
                    onClick={() => setExpanded(true)}
                    className="bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-none text-xs uppercase tracking-wider font-semibold gap-1 shrink-0"
                  >
                    {t("Subscribe")}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              {/* Expanded details */}
              {expanded && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="grid md:grid-cols-3 gap-3">
                    <Input
                      placeholder={t("Full name")}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/40 rounded-none"
                    />
                    <Input
                      placeholder={t("Company")}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/40 rounded-none"
                    />
                    <Input
                      placeholder={t("Job title")}
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/40 rounded-none"
                    />
                  </div>

                  {/* Vertical selection */}
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.15em] font-semibold text-secondary mb-3">
                      {t("Select your interests")}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {VERTICALS.map((v) => (
                        <label
                          key={v.id}
                          className={`flex items-center gap-2 p-2.5 border cursor-pointer transition-colors text-sm ${
                            selectedVerticals.includes(v.id)
                              ? "border-secondary bg-secondary/10 text-primary-foreground"
                              : "border-primary-foreground/20 text-primary-foreground/60 hover:border-primary-foreground/40"
                          }`}
                        >
                          <Checkbox
                            checked={selectedVerticals.includes(v.id)}
                            onCheckedChange={() => toggleVertical(v.id)}
                            className="border-primary-foreground/40 data-[state=checked]:bg-secondary data-[state=checked]:border-secondary"
                          />
                          {t(v.label)}
                        </label>
                      ))}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-none text-xs uppercase tracking-wider font-semibold gap-2"
                  >
                    {t(submitting ? "Joining…" : "Join the Briefing List")}
                    {!submitting && <ArrowRight className="h-3.5 w-3.5" />}
                  </Button>

                  <p className="text-[10px] text-primary-foreground/40 text-center">
                    {t("Free · Unsubscribe anytime · No spam, ever")}
                  </p>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
