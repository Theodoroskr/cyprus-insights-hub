import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoginModal } from "@/components/auth/LoginModal";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { CheckoutDialog } from "@/components/marketplace/CheckoutPanel";
import { BannerBooking, type Placement } from "@/components/marketplace/BannerBooking";
import { Dashboard } from "@/components/marketplace/Dashboard";
import { ArticleEditor, emptyArticle } from "@/components/marketplace/ArticleEditor";
import { JobProducts } from "@/components/jobs/JobProducts";
import { useJobAccess, useJobEditions } from "@/hooks/useJobs";
import { CartPanel } from "@/components/marketplace/CartPanel";
import { ARTICLE_LIMITS, euro } from "@/lib/marketplace";
import { useSiteLang } from "@/lib/siteLang";
import { SITE_URL } from "@/lib/seo";
import { MP_TEXT, mpJsonLd } from "@/lib/marketplaceSeo";
import { addCartItem, CART_STORAGE_KEY, cartTotal, makeCartItem, parseCart, type CartItem, type CheckoutRequest } from "@/lib/marketplaceCart";

function initialCart(): CartItem[] {
  try { return parseCart(localStorage.getItem(CART_STORAGE_KEY)); } catch { return []; }
}

export default function MarketplacePage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get("tab") ?? "articles";
  const tab = requestedTab === "cart" ? "articles" : requestedTab;
  const [cart, setCart] = useState<CartItem[]>(initialCart);
  const [cartOpen, setCartOpen] = useState(requestedTab === "cart");
  const [checkout, setCheckout] = useState<CartItem[] | null>(null);
  const [login, setLogin] = useState<"login" | "register" | null>(null);
  const [newPr, setNewPr] = useState(false);
  const paid = params.get("checkout") === "done";
  const lang = useSiteLang();
  const t = MP_TEXT[lang];
  // The Jobs category appears with the first public launch; invited employers and admins see it earlier.
  const { access: jobAccess } = useJobAccess(), jobEditions = useJobEditions().data;
  const showJobs = jobAccess.admin || jobAccess.employers.length > 0 || Object.values(jobEditions ?? {}).some((e) => e.public_enabled);

  const packages = useQuery({ queryKey: ["mp-packages"], queryFn: async () => (await supabase.from("mp_article_packages").select("*").eq("active", true).order("sort_order")).data ?? [] });
  const placements = useQuery({ queryKey: ["mp-placements"], queryFn: async () => ((await supabase.from("mp_banner_placements").select("*").eq("active", true).order("sort_order")).data ?? []) as unknown as Placement[] });
  const settings = useQuery({ queryKey: ["mp-settings"], queryFn: async () => (await supabase.from("mp_settings").select("*").maybeSingle()).data });

  useEffect(() => {
    try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)); } catch { /* private browsing can refuse storage */ }
  }, [cart]);

  useEffect(() => {
    if (requestedTab === "cart") setCartOpen(true);
  }, [requestedTab]);

  // Payment is confirmed by the server a few seconds after checkout; refresh the dashboard meanwhile.
  useEffect(() => {
    if (!paid) return;
    setCart([]);
    const ts = [2000, 6000, 15000].map((ms) => setTimeout(() => qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("mp-") }), ms));
    return () => ts.forEach(clearTimeout);
  }, [paid, qc]);

  const setTab = (next: string) => {
    setCartOpen(false);
    setParams((p) => { const n = new URLSearchParams(p); n.set("tab", next); n.delete("checkout"); n.delete("session_id"); return n; });
  };
  const add = (request: CheckoutRequest, amountCents: number) => {
    const result = addCartItem(cart, makeCartItem(request, amountCents));
    setCart(result.items);
    toast.success(result.added ? "Added to your cart" : "That banner month is already in your cart");
    setCartOpen(true);
  };
  const openAuth = (mode: "login" | "register") => {
    setCartOpen(false);
    setLogin(mode);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={t.seoTitle} description={t.seoDescription} path="/marketplace" breadcrumbs={[{ name: t.home, href: "/" }, { name: "Marketplace", href: "/marketplace" }]} jsonLd={mpJsonLd(lang, SITE_URL, packages.data ?? [])} />
      <PaymentTestModeBanner />
      <TopNavigation onSearch={() => {}} />
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="border-b-4 border-double border-[hsl(var(--ink))] pb-4 mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-[0.2em]">{t.kicker}</div>
              <h1 className="font-serif text-4xl md:text-5xl font-bold">{t.h1}</h1>
              <p className="mt-2 max-w-2xl">{t.intro}</p>
            </div>
            <Button variant="outline" className="gap-2 shrink-0" onClick={() => setCartOpen(true)} aria-label={`Open cart with ${cart.length} items`}>
              <ShoppingCart className="h-4 w-4" /> Cart ({cart.length}) · {euro(cartTotal(cart))}
            </Button>
          </div>
        </header>
        {paid && <div className="border-2 border-[hsl(var(--ink))] p-3 mb-6" data-testid="checkout-done">Thank you, your payment went through. Your credits or bookings appear below within a few seconds.</div>}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex-wrap h-auto mb-6">
            <TabsTrigger value="press-release">{t.tabPr}</TabsTrigger>
            <TabsTrigger value="articles">{t.tabArticles}</TabsTrigger>
            <TabsTrigger value="banners">{t.tabBanners}</TabsTrigger>
            {showJobs && <TabsTrigger value="jobs">{lang === "el" ? "Θέσεις εργασίας" : "Jobs"}</TabsTrigger>}
            <TabsTrigger value="dashboard">{t.tabDashboard}</TabsTrigger>
          </TabsList>
          <TabsContent value="press-release">
            <div className="grid md:grid-cols-[1.4fr_1fr] gap-8 border border-[hsl(var(--ink)/0.35)] p-6">
              <div>
                <div className="text-[11px] uppercase tracking-widest">{t.prKicker}</div>
                <h2 className="font-serif text-3xl font-bold mt-1">{t.prH2}</h2>
                <p className="mt-3 text-sm">{t.prIntro}</p>
                <ul className="list-disc pl-5 mt-4 space-y-2 text-sm">
                  {t.prRules.map((x) => <li key={x}>{x}</li>)}
                  <li>{t.limits(ARTICLE_LIMITS)}</li>
                </ul>
              </div>
              <div className="border-l border-[hsl(var(--ink)/0.25)] pl-6 flex flex-col justify-center items-start gap-3">
                <p className="text-sm">{user ? "Your release will be linked to your buyer account." : "Create a free buyer account with your company and contact details to begin."}</p>
                <Button className="w-full" onClick={() => user ? setNewPr(true) : openAuth("register")}>{user ? "Start your free press release" : "Register and start"}</Button>
                {!user && <Button variant="outline" className="w-full" onClick={() => openAuth("login")}>Sign in to submit</Button>}
              </div>
            </div>
          </TabsContent>
          <TabsContent value="articles">
            <div className="grid md:grid-cols-3 gap-4" data-testid="article-packages">
              {(packages.data ?? []).map((p, i) => (
                <div key={p.price_id} className={`border p-5 flex flex-col ${i === 1 ? "border-2 border-[hsl(var(--ink))]" : "border-[hsl(var(--ink)/0.3)]"}`}>
                  <div className="font-serif text-2xl font-bold">{p.name}</div>
                  <div className="text-3xl font-serif my-2">{euro(p.price_cents)}</div>
                  <div className="text-sm">{p.credits} credit{p.credits > 1 ? "s" : ""} · valid {p.valid_days >= 365 ? "12 months" : `${p.valid_days} days`} from purchase</div>
                  {p.credits > 1 && <div className="text-xs text-muted-foreground">{euro(Math.round(p.price_cents / p.credits))} per article</div>}
                  <Button className="mt-4" onClick={() => add({ kind: "credits", priceId: p.price_id, title: `Sponsored articles: ${p.name}` }, p.price_cents)}>Add to cart</Button>
                </div>
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-6 mt-8 text-sm">
              <div>
                <h2 className="font-serif text-xl font-bold mb-2">{t.howH2}</h2>
                <ol className="list-decimal pl-5 space-y-1">
                  {t.how.map((x) => <li key={x}>{x}</li>)}
                </ol>
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold mb-2">{t.reqH2}</h2>
                <ul className="list-disc pl-5 space-y-1">
                  <li>{t.limits(ARTICLE_LIMITS)}</li>
                  {t.req.map((x) => <li key={x}>{x}</li>)}
                </ul>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="banners">
            {placements.data && <BannerBooking placements={placements.data} deadlineDays={settings.data?.creative_deadline_business_days ?? 5} onCheckout={add} />}
          </TabsContent>
          {showJobs && <TabsContent value="jobs"><JobProducts onAdd={add} /></TabsContent>}
          <TabsContent value="dashboard">
            {user ? (
              <Dashboard userId={user.id} categories={settings.data?.categories ?? []} placements={placements.data ?? []} />
            ) : (
              <div className="text-center py-10 space-y-3">
                <p>Sign in to see your credits, articles, press releases and campaigns.</p>
                <div className="flex justify-center gap-2"><Button onClick={() => openAuth("login")}>Sign in</Button><Button variant="outline" onClick={() => openAuth("register")}>Create free account</Button></div>
              </div>
            )}
          </TabsContent>
        </Tabs>
        <section className="mt-12 border-t-4 border-double border-[hsl(var(--ink))] pt-6" data-testid="marketplace-faq" aria-labelledby="mp-faq">
          <h2 id="mp-faq" className="font-serif text-2xl font-bold mb-4">{t.faqH2}</h2>
          <div className="grid md:grid-cols-2 gap-x-8 gap-y-5 text-sm">
            {t.faq.map((f) => (
              <div key={f.q}>
                <h3 className="font-serif text-lg font-bold">{f.q}</h3>
                <p className="mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
      <CartPanel
        open={cartOpen}
        onOpenChange={setCartOpen}
        items={cart}
        signedIn={!!user}
        onRemove={(id) => setCart((items) => items.filter((item) => item.id !== id))}
        onRegister={() => openAuth("register")}
        onSignIn={() => openAuth("login")}
        onCheckout={() => { if (!cart.length) return; setCheckout(cart); setCartOpen(false); }}
      />
      <CheckoutDialog items={checkout} onClose={() => setCheckout(null)} />
      {newPr && user && <ArticleEditor userId={user.id} categories={settings.data?.categories ?? []} article={emptyArticle("cy", "press_release")} onClose={() => setNewPr(false)} />}
      <LoginModal isOpen={!!login} onClose={() => setLogin(null)} defaultTab={login ?? "login"} marketplace />
    </div>
  );
}
