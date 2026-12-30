import { BannerPreviewImage } from "@/components/banners/BannerPreviewImage";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ARTICLE_STATUS_LABEL, editionLabel, wordCount } from "@/lib/marketplace";

/** Editors' queue for paid sponsored articles and banner artwork, plus Marketplace settings. */
export function MarketplacePanel() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("mp-admin") });
  const arts = useQuery({ queryKey: ["mp-admin-articles"], queryFn: async () => (await supabase.from("mp_articles").select("*").in("status", ["in_review", "approved", "scheduled", "rejected"]).order("submitted_at")).data ?? [] });
  const creatives = useQuery({ queryKey: ["mp-admin-creatives"], queryFn: async () => (await supabase.from("mp_creatives").select("*").eq("status", "submitted").order("created_at")).data ?? [] });
  const bookings = useQuery({ queryKey: ["mp-admin-bookings"], queryFn: async () => (await supabase.from("mp_banner_bookings").select("*").in("status", ["confirmed", "flagged"]).order("month")).data ?? [] });
  const settings = useQuery({ queryKey: ["mp-admin-settings"], queryFn: async () => (await supabase.from("mp_settings").select("*").maybeSingle()).data });
  const placements = useQuery({ queryKey: ["mp-admin-placements"], queryFn: async () => (await supabase.from("mp_banner_placements").select("*").order("sort_order")).data ?? [] });

  const review = useMutation({
    mutationFn: async (v: { id: string; action: string; notes?: string; at?: string }) => {
      const { error } = await supabase.rpc("mp_review_article", { p_id: v.id, p_action: v.action, p_notes: v.notes || null, p_publish_at: v.at ? new Date(v.at).toISOString() : null });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { refresh(); toast.success("Saved"); }, onError: (e: Error) => toast.error(e.message),
  });
  const reviewCreative = useMutation({
    mutationFn: async (v: { id: string; action: string; notes?: string }) => {
      const { error } = await supabase.rpc("mp_review_creative", { p_id: v.id, p_action: v.action, p_notes: v.notes || null });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { refresh(); toast.success("Saved"); }, onError: (e: Error) => toast.error(e.message),
  });
  const saveSettings = useMutation({
    mutationFn: async (v: { creative_deadline_business_days: number; hold_minutes: number; categories: string[] }) => {
      const { error } = await supabase.from("mp_settings").update({ ...v, updated_at: new Date().toISOString() }).eq("id", true);
      if (error) throw error;
    },
    onSuccess: () => { refresh(); toast.success("Settings saved"); }, onError: (e: Error) => toast.error(e.message),
  });
  const savePlacement = useMutation({
    mutationFn: async (v: { id: string; capacity: number; active: boolean }) => {
      const { error } = await supabase.from("mp_banner_placements").update({ capacity: v.capacity, rotation: v.capacity > 1 ? "rotation" : "exclusive", active: v.active }).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => { refresh(); toast.success("Placement saved"); }, onError: (e: Error) => toast.error(e.message),
  });

  const now = new Date();
  const needsAttention = (bookings.data ?? []).filter((b) => b.status === "flagged" || (new Date(`${b.month}T00:00:00Z`) <= now && !b.banner_placement_id));

  return (
    <div className="space-y-10" data-testid="marketplace-admin">
      <section>
        <h2 className="font-serif text-2xl font-bold mb-3">Sponsored articles to review ({arts.data?.length ?? 0})</h2>
        {(arts.data ?? []).map((a) => <ArticleReview key={a.id} a={a} onAction={(x) => review.mutate({ id: a.id, ...x })} />)}
      </section>
      <section>
        <h2 className="font-serif text-2xl font-bold mb-3">Banner artwork to review ({creatives.data?.length ?? 0})</h2>
        {(creatives.data ?? []).map((c) => <CreativeReview key={c.id} c={c} onAction={(x) => reviewCreative.mutate({ id: c.id, ...x })} />)}
      </section>
      <section>
        <h2 className="font-serif text-2xl font-bold mb-3">Bookings needing attention ({needsAttention.length})</h2>
        <p className="text-sm text-muted-foreground mb-2">Bookings over capacity, or months that started without approved artwork. Agree a future month with the advertiser before moving one.</p>
        {needsAttention.map((b) => <div key={b.id} className="text-sm border-b py-1">{b.placement_id} · {editionLabel(b.edition)} · {b.slot_id} · {b.month} · {b.status}</div>)}
      </section>
      <section>
        <h2 className="font-serif text-2xl font-bold mb-3">Settings</h2>
        {settings.data && <SettingsForm s={settings.data} onSave={(v) => saveSettings.mutate(v)} />}
        <div className="mt-4 space-y-2">
          {(placements.data ?? []).map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 text-sm">
              <span className="w-48 font-semibold">{p.name}</span>
              <label>Advertisers per month <Input type="number" min={1} max={10} defaultValue={p.capacity} className="w-20 inline-block" id={`cap-${p.id}`} /></label>
              <label className="flex items-center gap-1"><input type="checkbox" defaultChecked={p.active} id={`act-${p.id}`} /> On sale</label>
              <Button size="sm" variant="outline" onClick={() => savePlacement.mutate({ id: p.id, capacity: Number((document.getElementById(`cap-${p.id}`) as HTMLInputElement).value), active: (document.getElementById(`act-${p.id}`) as HTMLInputElement).checked })}>Save</Button>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">Prices are fixed in the payment catalogue; ask for a price change and it will be updated in both places.</p>
        </div>
      </section>
    </div>
  );
}

function ArticleReview({ a, onAction }: { a: any; onAction: (x: { action: string; notes?: string; at?: string }) => void }) {
  const [notes, setNotes] = useState(a.editor_notes ?? "");
  const [at, setAt] = useState("");
  const [open, setOpen] = useState(false);
  const isPr = a.submission_type === "press_release";
  return (
    <div className="border border-[hsl(var(--ink)/0.3)] p-3 mb-3">
      <div className="text-[10px] uppercase tracking-widest">{isPr ? "Free press release" : "Sponsored article"} · {editionLabel(a.edition)} · {a.language} · {a.category} · {a.company_name} · {ARTICLE_STATUS_LABEL[a.status]}</div>
      <div className="font-serif font-bold">{a.headline}</div>
      <p className="text-sm">{a.summary}</p>
      {isPr && a.press_contact && <p className="text-xs mt-1">Press contact: {a.press_contact}</p>}
      <button className="text-xs underline" onClick={() => setOpen(!open)}>{open ? "Hide" : "Read"} full text ({wordCount(a.body)} words)</button>
      {open && <div className="text-sm whitespace-pre-wrap mt-2 max-h-80 overflow-y-auto border p-2">{a.cover_url && <img src={a.cover_url} alt="" className="max-h-40 mb-2" />}{a.body}{(a.links ?? []).map((l: any) => <div key={l.url}>Link: {l.url}</div>)}</div>}
      <Textarea className="mt-2" rows={2} placeholder="Notes to the company" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="flex flex-wrap gap-2 mt-2 items-center">
        {a.status === "rejected" ? (
          isPr && <Button size="sm" variant="outline" onClick={() => onAction({ action: "restore_free", notes })}>Restore free allowance</Button>
        ) : (
          <>
            {a.status === "in_review" && <Button size="sm" variant="outline" onClick={() => onAction({ action: "approve", notes })}>Approve</Button>}
            <Input type="datetime-local" aria-label="Publish at" value={at} onChange={(e) => setAt(e.target.value)} className="w-56" />
            <Button size="sm" onClick={() => onAction({ action: "publish", notes, at })}>{at ? "Schedule" : "Publish now"}</Button>
            <Button size="sm" variant="outline" disabled={!notes.trim()} onClick={() => onAction({ action: "request_changes", notes })}>Request changes</Button>
            <Button size="sm" variant="ghost" disabled={!notes.trim()} onClick={() => onAction({ action: "reject", notes })}>{isPr ? "Reject" : "Reject (credit returned)"}</Button>
          </>
        )}
      </div>
    </div>
  );
}

function CreativeReview({ c, onAction }: { c: any; onAction: (x: { action: string; notes?: string }) => void }) {
  const [notes, setNotes] = useState("");
  return (
    <div className="border border-[hsl(var(--ink)/0.3)] p-3 mb-3 space-y-2">
      <div className="text-sm">{c.alt_text} → <a className="underline" href={c.destination_url} target="_blank" rel="noopener noreferrer">{c.destination_url}</a></div>
      <BannerPreviewImage url={c.desktop_url} alt="desktop" className="max-h-32 w-auto border" />
      <BannerPreviewImage url={c.mobile_url} alt="mobile" className="max-h-32 w-auto border" />
      <Input placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="flex gap-2">
        <Button size="sm" onClick={() => onAction({ action: "approve", notes })}>Approve</Button>
        <Button size="sm" variant="outline" disabled={!notes.trim()} onClick={() => onAction({ action: "request_changes", notes })}>Request changes</Button>
      </div>
    </div>
  );
}

function SettingsForm({ s, onSave }: { s: any; onSave: (v: { creative_deadline_business_days: number; hold_minutes: number; categories: string[] }) => void }) {
  const [days, setDays] = useState(s.creative_deadline_business_days);
  const [hold, setHold] = useState(s.hold_minutes);
  const [cats, setCats] = useState((s.categories ?? []).join(", "));
  return (
    <div className="grid sm:grid-cols-3 gap-3 text-sm items-end">
      <label>Booking & artwork deadline (business days before launch)<Input type="number" min={0} max={30} value={days} onChange={(e) => setDays(Number(e.target.value))} /></label>
      <label>Checkout hold (minutes, min 35)<Input type="number" min={35} max={120} value={hold} onChange={(e) => setHold(Number(e.target.value))} /></label>
      <label className="sm:col-span-3">Article categories (comma separated)<Input value={cats} onChange={(e) => setCats(e.target.value)} /></label>
      <Button className="w-fit" onClick={() => onSave({ creative_deadline_business_days: days, hold_minutes: Math.max(35, hold), categories: cats.split(",").map((x: string) => x.trim()).filter(Boolean) })}>Save settings</Button>
    </div>
  );
}
