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
import { CartPanel } from "@/components/marketplace/CartPanel";
import { ARTICLE_LIMITS, euro } from "@/lib/marketplace";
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
      <SEOHead title="Marketplace — Sponsored Articles, Free Press Releases & Banners | BHub Network" description="Submit one free press release per company, publish sponsored articles and book monthly banner placements across the Cyprus, Greece and International editions." />
      <PaymentTestModeBanner />
      <TopNavigation onSearch={() => {}} />
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="border-b-4 border-double border-[hsl(var(--ink))] pb-4 mb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-[0.2em]">BHub Network · Marketplace</div>
              <h1 className="font-serif text-4xl md:text-5xl font-bold">Reach business readers in Cyprus, Greece and beyond</h1>
              <p className="mt-2 max-w-2xl">Submit your company's free press release, publish a sponsored article or book a banner for a whole calendar month. Every submission is checked by our editors.</p>
            </div>
            <Button variant="outline" className="gap-2 shrink-0" onClick={() => setCartOpen(true)} aria-label={`Open cart with ${cart.length} items`}>
              <ShoppingCart className="h-4 w-4" /> Cart ({cart.length}) · {euro(cartTotal(cart))}
            </Button>
          </div>
        </header>
        {paid && <div className="border-2 border-[hsl(var(--ink))] p-3 mb-6" data-testid="checkout-done">Thank you, your payment went through. Your credits or bookings appear below within a few seconds.</div>}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex-wrap h-auto mb-6">
            <TabsTrigger value="press-release">Free Press Release</TabsTrigger>
            <TabsTrigger value="articles">Sponsored Articles</TabsTrigger>
            <TabsTrigger value="banners">Advertise with Banners</TabsTrigger>
            <TabsTrigger value="dashboard">My dashboard</TabsTrigger>
          </TabsList>
          <TabsContent value="press-release">
            <div className="grid md:grid-cols-[1.4fr_1fr] gap-8 border border-[hsl(var(--ink)/0.35)] p-6">
              <div>
                <div className="text-[11px] uppercase tracking-widest">One per company · Free</div>
                <h2 className="font-serif text-3xl font-bold mt-1">Share your company's announcement</h2>
                <p className="mt-3 text-sm">Send one press release for editorial review in Cyprus (English or Greek), Greece (Greek) or International (English). There is no charge and no article credit is used.</p>
                <ul className="list-disc pl-5 mt-4 space-y-2 text-sm">
                  <li>One free submission per company, across all editions.</li>
                  <li>Our editors can approve, request changes or reject it.</li>
                  <li>Accepted announcements are labelled <strong>Press release</strong>, never presented as independent reporting or paid sponsored content.</li>
                  <li>Headline up to {ARTICLE_LIMITS.headline} characters; summary up to {ARTICLE_LIMITS.summaryWords} words; body {ARTICLE_LIMITS.bodyMin}–{ARTICLE_LIMITS.bodyMax} words.</li>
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
                <h2 className="font-serif text-xl font-bold mb-2">How it works</h2>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Add one or more packages to your cart and pay once.</li>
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
            {placements.data && <BannerBooking placements={placements.data} deadlineDays={settings.data?.creative_deadline_business_days ?? 5} onCheckout={add} />}
          </TabsContent>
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
