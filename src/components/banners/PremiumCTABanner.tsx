import { useState } from "react";
import { Crown, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { LoginModal } from "@/components/auth/LoginModal";

const freeFeatures = [
  "Unlimited article access",
  "Save tool results",
  "Weekly intelligence digest",
  "Regulatory calendar",
];

const premiumFeatures = [
  "Everything in Free",
  "PDF report exports",
  "Daily briefing email",
  "Custom alerts & digests",
  "Priority directory listing",
  "1-on-1 advisory booking",
];

export function PremiumCTABanner() {
  const { user, profile } = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  // Don't show to premium users
  if (profile?.tier === "premium") return null;

  return (
    <>
      <section className="section-rule print-frame-scope">
        <div className="container mx-auto px-4 pb-8">
          <div className="bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] border-t-[3px] border-double border-b border-[hsl(var(--ink))] py-10 px-8">
            <div className="text-center mb-8">
              <Crown className="h-8 w-8 text-secondary mx-auto mb-3" />
              <h2 className="text-2xl md:text-3xl font-serif font-bold mb-2">
                BusinessHub Premium
              </h2>
              <p className="text-[hsl(var(--ink)/0.7)] max-w-lg mx-auto text-sm">
                Your competitive edge in Cyprus business intelligence
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
              {/* Free tier */}
              <div className="border border-[hsl(var(--ink)/0.4)] p-6">
                <p className="text-[10px] uppercase tracking-[0.15em] font-semibold text-secondary mb-3">Free</p>
                <ul className="space-y-2.5">
                  {freeFeatures.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-[hsl(var(--ink)/0.85)]">
                      <Check className="h-3.5 w-3.5 text-secondary shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                {!user && (
                  <Button
                    onClick={() => setShowLogin(true)}
                    variant="outline"
                    className="w-full mt-5 rounded-none text-xs uppercase tracking-wider font-semibold border-[hsl(var(--ink))] bg-transparent text-[hsl(var(--ink))] hover:bg-[hsl(var(--ink)/0.06)]"
                  >
                    Register Free
                  </Button>
                )}
              </div>

              {/* Premium tier */}
              <div className="border-2 border-[hsl(var(--ink))] p-6 relative">
                <div className="absolute -top-3 left-4 bg-[hsl(var(--ink))] text-[hsl(var(--newsprint))] text-[10px] uppercase tracking-[0.15em] font-bold px-3 py-1">
                  Coming soon
                </div>
                <p className="text-[10px] uppercase tracking-[0.15em] font-semibold text-secondary mb-3">Premium</p>
                <ul className="space-y-2.5">
                  {premiumFeatures.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-[hsl(var(--ink))]">
                      <Check className="h-3.5 w-3.5 text-secondary shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                {!user ? (
                  <Button
                    onClick={() => setShowLogin(true)}
                    className="w-full mt-5 bg-[hsl(var(--ink))] text-[hsl(var(--newsprint))] hover:bg-[hsl(var(--ink)/0.85)] rounded-none text-xs uppercase tracking-wider font-semibold gap-2"
                  >
                    Register free for early access
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Button
                    disabled
                    className="w-full mt-5 bg-[hsl(var(--ink))] text-[hsl(var(--newsprint))] rounded-none text-xs uppercase tracking-wider font-semibold"
                  >
                    Coming soon — you're on the list
                  </Button>
                )}
                <p className="text-[11px] text-[hsl(var(--ink)/0.6)] mt-2 text-center">
                  Premium launches after the beta. Registered members hear first.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} defaultTab="register" />
    </>
  );
}
