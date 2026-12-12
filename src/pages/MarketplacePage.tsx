import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoginModal } from "@/components/auth/LoginModal";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { CheckoutDialog, type CheckoutRequest } from "@/components/marketplace/CheckoutPanel";
import { BannerBooking, type Placement } from "@/components/marketplace/BannerBooking";
import { Dashboard } from "@/components/marketplace/Dashboard";
import { ARTICLE_LIMITS, euro } from "@/lib/marketplace";

export default function MarketplacePage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "articles";
  const [checkout, setCheckout] = useState<CheckoutRequest | null>(null);
  const [login, setLogin] = useState(false);
  const paid = params.get("checkout") === "done";

  const packages = useQuery({ queryKey: ["mp-packages"], queryFn: async () => (await supabase.from("mp_article_packages").select("*").eq("active", true).order("sort_order")).data ?? [] });
  const placements = useQuery({ queryKey: ["mp-placements"], queryFn: async () => ((await supabase.from("mp_banner_placements").select("*").eq("active", true).order("sort_order")).data ?? []) as unknown as Placement[] });
  const settings = useQuery({ queryKey: ["mp-settings"], queryFn: async () => (await supabase.from("mp_settings").select("*").maybeSingle()).data });

  // Payment is confirmed by the server a few seconds after checkout; refresh the dashboard meanwhile.
  useEffect(() => {
    if (!paid) return;
    const ts = [2000, 6000, 15000].map((ms) => setTimeout(() => qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("mp-") }), ms));
    return () => ts.forEach(clearTimeout);
  }, [paid, qc]);

  const setTab = (t: string) => setParams((p) => { const n = new URLSearchParams(p); n.set("tab", t); n.delete("checkout"); n.delete("session_id"); return n; });
  const buy = (r: CheckoutRequest) => (user ? setCheckout(r) : setLogin(true));

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Marketplace — Sponsored Articles & Banner Advertising | BHub Network" description="Publish sponsored articles and book monthly banner placements across the Cyprus, Greece and International editions." />
      <PaymentTestModeBanner />
      <TopNavigation onSearch={() => {}} />
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="border-b-4 border-double border-[hsl(var(--ink))] pb-4 mb-6">
          <div className="text-[11px] uppercase tracking-[0.2em]">BHub Network · Marketplace</div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold">Reach business readers in Cyprus, Greece and beyond</h1>
          <p className="mt-2 max-w-2xl">Publish a sponsored article or book a banner for a whole calendar month. Pay by card; every article and banner is checked by our editors before it appears.</p>
        </header>
        {paid && <div className="border-2 border-[hsl(var(--ink))] p-3 mb-6" data-testid="checkout-done">Thank you, your payment went through. Your credits or booking appear below within a few seconds.</div>}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex-wrap h-auto mb-6">
            <TabsTrigger value="articles">Publish an Article</TabsTrigger>
            <TabsTrigger value="banners">Advertise with Banners</TabsTrigger>
            <TabsTrigger value="dashboard">My dashboard</TabsTrigger>
          </TabsList>
          <TabsContent value="articles">
            <div className="grid md:grid-cols-3 gap-4" data-testid="article-packages">
              {(packages.data ?? []).map((p, i) => (
                <div key={p.price_id} className={`border p-5 flex flex-col ${i === 1 ? "border-2 border-[hsl(var(--ink))]" : "border-[hsl(var(--ink)/0.3)]"}`}>
                  <div className="font-serif text-2xl font-bold">{p.name}</div>
                  <div className="text-3xl font-serif my-2">{euro(p.price_cents)}</div>
                  <div className="text-sm">{p.credits} credit{p.credits > 1 ? "s" : ""} · valid {p.valid_days >= 365 ? "12 months" : `${p.valid_days} days`} from purchase</div>
                  {p.credits > 1 && <div className="text-xs text-muted-foreground">{euro(Math.round(p.price_cents / p.credits))} per article</div>}
                  <Button className="mt-4" onClick={() => buy({ kind: "credits", priceId: p.price_id, title: `Sponsored articles: ${p.name}` })}>Buy {p.name}</Button>
                </div>
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-6 mt-8 text-sm">
              <div>
                <h2 className="font-serif text-xl font-bold mb-2">How it works</h2>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Buy a package. Credits appear in your dashboard once payment is confirmed.</li>
                  <li>Write your article. One credit covers one article in one edition: Cyprus (English or Greek), Greece (Greek) or International (English).</li>
                  <li>Submit it. A credit is reserved while our editors review it; a rejected article gets its credit back.</li>
                  <li>Once approved, it is published with a clear "Sponsored Content" label.</li>
                </ol>
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold mb-2">Article requirements</h2>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Headline up to {ARTICLE_LIMITS.headline} characters; summary up to {ARTICLE_LIMITS.summaryWords} words</li>
                  <li>Body {ARTICLE_LIMITS.bodyMin}–{ARTICLE_LIMITS.bodyMax} words</li>
                  <li>Cover image with caption and credit, plus up to two more images</li>
                  <li>Up to two external links</li>
                </ul>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="banners">
            {placements.data && (
              <BannerBooking placements={placements.data} deadlineDays={settings.data?.creative_deadline_business_days ?? 5}
                onCheckout={buy} signedIn={!!user} onSignIn={() => setLogin(true)} />
            )}
          </TabsContent>
          <TabsContent value="dashboard">
            {user ? (
              <Dashboard userId={user.id} categories={settings.data?.categories ?? []} placements={placements.data ?? []} />
            ) : (
              <div className="text-center py-10"><p className="mb-3">Sign in to see your credits, articles and campaigns.</p><Button onClick={() => setLogin(true)}>Sign in</Button></div>
            )}
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
      <CheckoutDialog request={checkout} onClose={() => setCheckout(null)} />
      <LoginModal isOpen={login} onClose={() => setLogin(false)} />
    </div>
  );
}
