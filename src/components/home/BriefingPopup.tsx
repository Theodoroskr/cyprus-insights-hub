import { useEffect, useState } from "react";
import { Mail, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUiText } from "@/lib/siteLang";
import { briefingSignupRow, briefingSignupResult } from "@/lib/briefingSignup";
import { POPUP_DELAY_MS, briefingPopupDue, markBriefingSubscribed, snoozeBriefingPopup } from "@/lib/briefingPopup";

/** Homepage pop-up inviting visitors to the free weekly briefing (rules in src/lib/briefingPopup.ts). */
export function BriefingPopup({ delayMs = POPUP_DELAY_MS }: { delayMs?: number }) {
  const t = useUiText();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const start = Date.now();
    // Re-checked each second: it also waits for the cookie notice to be answered.
    const timer = setInterval(() => {
      if (Date.now() - start < delayMs || !briefingPopupDue()) return;
      clearInterval(timer);
      setOpen(true);
    }, 1000);
    return () => clearInterval(timer);
  }, [delayMs]);

  const close = (next: boolean) => {
    if (next) return;
    if (!done) snoozeBriefingPopup();
    setOpen(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    const { error } = await supabase.from("newsletter_subscribers").insert(briefingSignupRow(email));
    setBusy(false);
    if (briefingSignupResult(error) === "error") {
      toast.error(t("Something went wrong. Please try again."));
      return;
    }
    markBriefingSubscribed();
    setDone(true);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-md border-0 p-0 overflow-hidden sm:rounded-none w-[calc(100%-2rem)]">
        <div className="navy-gradient text-primary-foreground p-6 md:p-8 [&~button]:text-primary-foreground">
          {done ? (
            <div className="text-center py-4">
              <Check className="h-8 w-8 text-secondary mx-auto mb-3" />
              <DialogTitle className="font-serif text-xl mb-2">{t("You're signed up")}</DialogTitle>
              <DialogDescription className="text-sm text-primary-foreground/70">
                {t("The free weekly Cyprus business briefing will arrive in your inbox.")}
              </DialogDescription>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-3">
                <Mail className="h-4 w-4 text-secondary" />
                <span className="text-[10px] uppercase tracking-[0.15em] font-semibold text-secondary">{t("Free weekly briefing")}</span>
              </div>
              <DialogTitle className="font-serif font-bold text-2xl leading-tight mb-2">
                {t("The week in Cyprus business, in one email")}
              </DialogTitle>
              <DialogDescription className="text-sm text-primary-foreground/70 mb-5">
                {t("The week's most-read stories, regulatory changes and figures. Free, once a week.")}
              </DialogDescription>
              <form onSubmit={submit} className="space-y-3">
                <Input
                  type="email"
                  required
                  aria-label={t("Your email")}
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/40 rounded-none"
                />
                <Button type="submit" disabled={busy} className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-none font-semibold">
                  {t(busy ? "Signing up…" : "Sign up free")}
                </Button>
              </form>
              <div className="flex items-center justify-between mt-4 text-[11px] text-primary-foreground/50">
                <span>{t("Free · Unsubscribe anytime")}</span>
                <button type="button" onClick={() => close(false)} className="underline underline-offset-2 hover:text-primary-foreground">
                  {t("No thanks")}
                </button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
