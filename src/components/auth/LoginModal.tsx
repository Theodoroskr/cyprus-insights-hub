import { useEffect, useState } from "react";
import { X, Mail, Lock, User as UserIcon, Building2, MapPin, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "login" | "register";
  /** Marketplace registration collects the buyer's company billing profile. */
  marketplace?: boolean;
}

export function LoginModal({ isOpen, onClose, defaultTab = "login", marketplace = false }: LoginModalProps) {
  const [tab, setTab] = useState<"login" | "register">(defaultTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [country, setCountry] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);
  const { signIn, signUp } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setTab(defaultTab);
      setForgot(false);
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("If that email has an account, a reset link is on its way.");
        setForgot(false);
        return;
      }
      if (tab === "login") {
        await signIn(email, password);
        toast.success("Welcome back!");
      } else {
        await signUp(email, password, {
          full_name: fullName,
          company,
          country: marketplace ? country : undefined,
          vat_number: marketplace ? vatNumber : undefined,
          emailRedirectTo: marketplace ? `${window.location.origin}/marketplace?tab=cart` : undefined,
        });
        toast.success(marketplace
          ? "Account created! Check your email to verify. Your Marketplace cart will be waiting."
          : "Account created! Check your email to verify.");
      }
      onClose();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const benefits = marketplace
    ? ["One free press release per company", "Buy sponsored articles and banner campaigns", "Track reviews, credits, artwork and billing"]
    : ["Unlimited article access", "Save tool results & bookmarks", "Weekly intelligence digest", "Regulatory calendar access"];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border w-full max-w-md mx-4 max-h-[92vh] overflow-y-auto animate-fade-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-foreground flex items-center justify-center">
              <span className="text-background font-serif font-bold text-xs">B</span>
            </div>
            <span className="font-serif font-bold text-foreground" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              {marketplace ? "BHub Network · Buyer account" : <>BusinessHub<span className="text-secondary">.cy</span></>}
            </span>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex border-b border-border">
          {(["login", "register"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setForgot(false); }}
              className={`flex-1 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors border-b-2 ${
                tab === t ? "text-foreground border-secondary" : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              {t === "login" ? "Sign In" : "Register Free"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {tab === "register" && (
            <>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={marketplace ? "Contact person" : "Full name"}
                  aria-label={marketplace ? "Contact person" : "Full name"}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={marketplace}
                  className="pl-10 rounded-none"
                />
              </div>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={marketplace ? "Company name" : "Company (optional)"}
                  aria-label="Company name"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  required={marketplace}
                  className="pl-10 rounded-none"
                />
              </div>
              {marketplace && (
                <>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Country"
                      aria-label="Country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      required
                      maxLength={80}
                      className="pl-10 rounded-none"
                    />
                  </div>
                  <div className="relative">
                    <ReceiptText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="VAT number (optional)"
                      aria-label="VAT number (optional)"
                      value={vatNumber}
                      onChange={(e) => setVatNumber(e.target.value)}
                      maxLength={40}
                      className="pl-10 rounded-none"
                    />
                  </div>
                </>
              )}
            </>
          )}
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="pl-10 rounded-none"
            />
          </div>
          {forgot ? (
            <p className="text-xs text-muted-foreground">Enter your account email and we'll send you a link to set a new password.</p>
          ) : (
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="pl-10 rounded-none"
              />
            </div>
          )}

          <Button type="submit" className="w-full rounded-none font-semibold uppercase tracking-wider text-xs h-11" disabled={loading}>
            {loading ? "Please wait..." : forgot ? "Send reset link" : tab === "login" ? "Sign In" : "Create Free Account"}
          </Button>

          {tab === "login" && (
            <button
              type="button"
              onClick={() => setForgot((f) => !f)}
              className="block w-full text-center text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
            >
              {forgot ? "Back to sign in" : "Forgot password?"}
            </button>
          )}

          {tab === "register" && (
            <div className="space-y-2 pt-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold text-center">Free account includes</p>
              <ul className="space-y-1.5">
                {benefits.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="w-1 h-1 rounded-full bg-secondary" />
                    {item}
                  </li>
                ))}
              </ul>
              {marketplace && <p className="text-[11px] text-center text-muted-foreground">You must confirm your email before purchasing or submitting content.</p>}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
