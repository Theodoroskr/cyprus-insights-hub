import { articlePath, sponsoredPath } from "@/lib/articleUrl";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ARTICLE_STATUS_LABEL, EDITIONS, creditSummary, editionLabel, euro } from "@/lib/marketplace";
import { ArticleEditor, emptyArticle, type MpArticle } from "./ArticleEditor";
import { uploadCampaignImage } from "./upload";
import { BannerPreviewImage } from "@/components/banners/BannerPreviewImage";
import type { Placement } from "./BannerBooking";

const d = (s: string | null) => (s ? new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
const monthName = (m: string) => new Date(`${m}T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export function Dashboard({ userId, categories, placements }: { userId: string; categories: string[]; placements: Placement[] }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<MpArticle | null>(null);
  const lots = useQuery({ queryKey: ["mp-lots", userId], queryFn: async () => (await supabase.from("mp_credit_lots").select("*").order("expires_at")).data ?? [] });
  const arts = useQuery({ queryKey: ["mp-articles", userId], queryFn: async () => (await supabase.from("mp_articles").select("*").eq("user_id", userId).order("created_at", { ascending: false })).data ?? [] });
  const orders = useQuery({ queryKey: ["mp-orders", userId], queryFn: async () => (await supabase.from("mp_orders").select("*").eq("user_id", userId).order("created_at", { ascending: false })).data ?? [] });
  const bookings = useQuery({ queryKey: ["mp-bookings", userId], queryFn: async () => (await supabase.from("mp_banner_bookings").select("*").eq("user_id", userId).in("status", ["confirmed", "flagged"]).order("month")).data ?? [] });
  const creatives = useQuery({ queryKey: ["mp-creatives", userId], queryFn: async () => (await supabase.from("mp_creatives").select("*").eq("user_id", userId).order("created_at", { ascending: false })).data ?? [] });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("mp_articles").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mp-articles"] }),
  });
  const duplicate = useMutation({
    mutationFn: async ({ a, edition }: { a: any; edition: "cy" | "gr" | "intl" }) => {
      const lang = EDITIONS.find((e) => e.id === edition)!.defaultLanguage;
      const { error } = await supabase.from("mp_articles").insert({
        user_id: userId, submission_type: "sponsored", edition, language: edition === "cy" ? a.language : lang, category: a.category, company_name: a.company_name,
        headline: a.headline, summary: a.summary, body: a.body, cover_url: a.cover_url, cover_caption: a.cover_caption,
        cover_credit: a.cover_credit, extra_images: a.extra_images, links: a.links, environment: a.environment,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["mp-articles"] }); toast.success("Draft copied. Each edition needs its own credit and review."); },
    onError: (e: Error) => toast.error(e.message),
  });

  const now = new Date();
  const sum = creditSummary(lots.data ?? [], arts.data ?? [], now);
  const drafts = (arts.data ?? []).filter((a) => a.status === "draft" && a.submission_type !== "press_release");
  const hasPr = (arts.data ?? []).some((a) => a.submission_type === "press_release");

  return (
    <div data-testid="marketplace-dashboard">
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[["Available credits", sum.available], ["Reserved", sum.reserved], ["Published", sum.used]].map(([l, n]) => (
          <div key={l as string} className="border border-[hsl(var(--ink)/0.3)] p-3 text-center"><div className="font-serif text-3xl font-bold">{n}</div><div className="text-xs uppercase tracking-widest">{l}</div></div>
        ))}
      </div>
      <Tabs defaultValue="articles">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="articles">My Articles & Releases</TabsTrigger>
          <TabsTrigger value="banners">Banner Campaigns</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>
        <TabsContent value="articles" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {drafts.length > 0 && `Submitting all ${drafts.length} sponsored draft${drafts.length > 1 ? "s" : ""} needs ${drafts.length} credit${drafts.length > 1 ? "s" : ""}. `}
              {(lots.data ?? []).filter((l) => l.credits > 0 && new Date(l.expires_at) > now).map((l) => `${l.credits}-credit package valid until ${d(l.expires_at)}`).join(" · ")}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={hasPr} title={hasPr ? "Your company's free press release already exists below" : "One free press release per company"} onClick={() => setEditing(emptyArticle("cy", "press_release"))}>Free press release</Button>
              <Button onClick={() => setEditing(emptyArticle())}>New sponsored article</Button>
            </div>
          </div>
          {(arts.data ?? []).length === 0 && <p className="text-muted-foreground">No articles or press releases yet.</p>}
          {(arts.data ?? []).map((a) => (
            <div key={a.id} className="border-b border-[hsl(var(--ink)/0.2)] pb-3 flex flex-wrap gap-3 justify-between">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-widest">
                  {a.submission_type === "press_release" ? "Free press release" : "Sponsored article"} · {editionLabel(a.edition)} · {a.language === "el" ? "Greek" : "English"} · <strong>{ARTICLE_STATUS_LABEL[a.status]}</strong>{a.publish_at && ` · ${d(a.publish_at)}`}
                </div>
                <div className="font-serif font-bold truncate">{a.headline || "Untitled draft"}</div>
                {a.editor_notes && ["changes_requested", "rejected"].includes(a.status) && <div className="text-xs">Editor: {a.editor_notes}</div>}
              </div>
              <div className="flex flex-wrap gap-2 items-start">
                {a.sponsored_content_id && a.status === "published" && <Button asChild size="sm" variant="outline"><a href={sponsoredPath(a.sponsored_content_id, a.headline)}>View live</a></Button>}
                {a.cna_article_id && ["published", "scheduled"].includes(a.status) && <Button asChild size="sm" variant="outline"><a href={articlePath(a.cna_article_id, a.headline)}>{a.status === "scheduled" ? "Preview" : "View live"}</a></Button>}
                {["draft", "changes_requested"].includes(a.status) && <Button size="sm" onClick={() => setEditing(a as unknown as MpArticle)}>Edit</Button>}
                {a.submission_type !== "press_release" && EDITIONS.filter((e) => e.id !== a.edition).map((e) => (
                  <Button key={e.id} size="sm" variant="ghost" onClick={() => duplicate.mutate({ a, edition: e.id })}>Copy for {e.label}</Button>
                ))}
                {a.status === "draft" && <Button size="sm" variant="ghost" onClick={() => del.mutate(a.id)}>Delete</Button>}
              </div>
            </div>
          ))}
        </TabsContent>
        <TabsContent value="banners" className="space-y-6">
          {(bookings.data ?? []).length === 0 && <p className="text-muted-foreground">No banner campaigns yet.</p>}
          {groupBy(bookings.data ?? [], (b) => b.order_id).map(([orderId, bs]) => {
            const pl = placements.find((p) => p.id === bs[0].placement_id);
            const cs = (creatives.data ?? []).filter((c) => c.order_id === orderId);
            const approved = cs.find((c) => c.status === "approved");
            const pending = cs.find((c) => c.status === "submitted");
            const started = new Date(`${bs[0].month}T00:00:00Z`) <= now;
            return (
              <div key={orderId} className="border border-[hsl(var(--ink)/0.3)] p-4 space-y-2">
                <div className="font-serif font-bold">{pl?.name} · {monthName(bs[0].month)}</div>
                <div className="text-sm">{bs.map((b) => editionLabel(b.edition)).join(", ")} ·{" "}
                  <strong>{bs.some((b) => b.status === "flagged") ? "Needs admin review" : approved ? (started ? "Live" : "Scheduled") : started ? "Needs admin review (no approved artwork)" : pending ? "Artwork in review" : "Awaiting artwork"}</strong>
                </div>
                {approved && <BannerPreviewImage url={approved.desktop_url} alt={approved.alt_text} className="max-h-24 w-auto border" />}
                {cs[0]?.status === "changes_requested" && <div className="text-xs">Editor: {cs[0].editor_notes}</div>}
                {!pending && pl && <CreativeForm userId={userId} orderId={orderId} placement={pl} />}
              </div>
            );
          })}
        </TabsContent>
        <TabsContent value="billing">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[hsl(var(--ink))] text-left"><th className="py-1">Date</th><th>Item</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {(orders.data ?? []).filter((o) => o.status !== "failed").map((o) => (
                <tr key={o.id} className="border-b border-[hsl(var(--ink)/0.2)]"><td className="py-1">{d(o.created_at)}</td><td>{o.description}</td><td>{euro(o.amount_cents)} + VAT where due</td><td className="capitalize">{o.status === "pending" ? "Awaiting payment" : o.status}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-muted-foreground mt-2">Receipts are emailed to you by the payment provider.</p>
        </TabsContent>
      </Tabs>
      {editing && <ArticleEditor userId={userId} categories={categories} article={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function groupBy<T>(xs: T[], k: (x: T) => string): [string, T[]][] {
  const m = new Map<string, T[]>();
  xs.forEach((x) => m.set(k(x), [...(m.get(k(x)) ?? []), x]));
  return [...m.entries()];
}

function CreativeForm({ userId, orderId, placement }: { userId: string; orderId: string; placement: Placement }) {
  const qc = useQueryClient();
  const [desk, setDesk] = useState<string | null>(null);
  const [mob, setMob] = useState<string | null>(null);
  const [url, setUrl] = useState("https://");
  const [alt, setAlt] = useState("");
  const [preview, setPreview] = useState<"desktop" | "mobile">("desktop");
  const up = async (f: File | undefined, s: (u: string) => void) => {
    if (!f) return;
    try { s(await uploadCampaignImage(userId, f, placement.max_kb)); } catch (e) { toast.error((e as Error).message); }
  };
  const submit = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("mp_creatives").insert({ user_id: userId, order_id: orderId, desktop_url: desk!, mobile_url: mob!, destination_url: url, alt_text: alt });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["mp-creatives"] }); toast.success("Artwork sent for review"); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="grid gap-2 border-t border-[hsl(var(--ink)/0.2)] pt-2 text-sm">
      <div className="font-semibold">Submit artwork</div>
      <label>Desktop ({placement.desktop_size}, up to {placement.max_kb} KB)<Input type="file" accept="image/*" onChange={(e) => up(e.target.files?.[0], setDesk)} /></label>
      <label>Mobile ({placement.mobile_size}, up to {placement.max_kb} KB)<Input type="file" accept="image/*" onChange={(e) => up(e.target.files?.[0], setMob)} /></label>
      <Input aria-label="Destination link" value={url} onChange={(e) => setUrl(e.target.value)} />
      <Input aria-label="Alt text" placeholder="Alt text (describe the banner)" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={150} />
      {(desk || mob) && (
        <div>
          <div className="flex gap-2 mb-1"><Button size="sm" variant={preview === "desktop" ? "default" : "outline"} onClick={() => setPreview("desktop")}>Desktop preview</Button><Button size="sm" variant={preview === "mobile" ? "default" : "outline"} onClick={() => setPreview("mobile")}>Mobile preview</Button></div>
          <div className={`border p-2 mx-auto ${preview === "mobile" ? "max-w-[390px]" : ""}`}>
            {(preview === "desktop" ? desk : mob) ? <BannerPreviewImage url={(preview === "desktop" ? desk : mob)!} alt={alt} className="block max-w-full h-auto mx-auto" /> : <div className="text-xs text-muted-foreground">Upload this size to preview it.</div>}
          </div>
        </div>
      )}
      <Button size="sm" className="w-fit" disabled={!desk || !mob || !/^https?:\/\/.+\..+/.test(url) || !alt.trim() || submit.isPending} onClick={() => submit.mutate()}>Send for review</Button>
    </div>
  );
}
