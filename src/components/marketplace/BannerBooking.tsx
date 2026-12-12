import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { EDITIONS, addMonths, campaignWindow, creativeDeadline, editionLabel, euro, firstBookableMonth, monthBookable, type Edition } from "@/lib/marketplace";
import type { CheckoutRequest } from "./CheckoutPanel";

export interface Placement {
  id: string; name: string; description: string | null; price_one_cents: number; price_all_cents: number; capacity: number;
  rotation: string; desktop_size: string; mobile_size: string; max_kb: number; slots: Record<string, string[]>;
}

const SLOT_LABEL: Record<string, string> = {
  "fintech-top": "FinTechHub", "compliance-top": "ComplianceHub", "regtech-top": "RegTechHub", "tourism-top": "TourismHub",
  "energy-top": "EnergyHub", "greece-mid": "Greece front page, mid-page", "intl-mid": "International front page, mid-page",
};
const fmt = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Europe/Nicosia", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const monthName = (m: string) => new Date(`${m}T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export function BannerBooking({ placements, deadlineDays, onCheckout, signedIn, onSignIn }: {
  placements: Placement[]; deadlineDays: number; onCheckout: (r: CheckoutRequest) => void; signedIn: boolean; onSignIn: () => void;
}) {
  const [pid, setPid] = useState(placements[0]?.id);
  const [scope, setScope] = useState<Edition | "all">("cy");
  const [slots, setSlots] = useState<Record<string, string>>({});
  const now = new Date();
  const first = firstBookableMonth(now);
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => addMonths(first, i)), [first]);
  const [month, setMonth] = useState<string | null>(null);
  const pl = placements.find((p) => p.id === pid);
  const editions: Edition[] = scope === "all" ? ["cy", "gr", "intl"] : [scope];
  const slotFor = (e: Edition) => slots[e] ?? pl?.slots[e]?.[0];

  const { data: taken = [] } = useQuery({
    queryKey: ["mp-availability", first],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("mp_banner_availability", { p_from: first, p_to: months[months.length - 1] });
      if (error) throw error;
      return data ?? [];
    },
  });
  const left = (m: string) =>
    pl ? Math.min(...editions.map((e) => pl.capacity - (taken.find((t) => t.placement_id === pl.id && t.edition === e && t.slot_id === slotFor(e) && t.month === m)?.taken ?? 0))) : 0;

  if (!pl) return <p className="text-muted-foreground">No placements are on sale right now.</p>;
  const total = scope === "all" ? pl.price_all_cents : pl.price_one_cents;
  const win = month ? campaignWindow(month) : null;

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8">
      <div className="space-y-8">
        <section>
          <h3 className="font-serif text-xl mb-3">1. Placement</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            {placements.map((p) => (
              <button key={p.id} type="button" onClick={() => { setPid(p.id); setMonth(null); }}
                className={`text-left border p-4 ${p.id === pid ? "border-[hsl(var(--ink))] border-2" : "border-[hsl(var(--ink)/0.3)]"}`}>
                <div className="font-serif font-bold">{p.name}</div>
                <div className="text-sm">{euro(p.price_one_cents)} one edition · {euro(p.price_all_cents)} all three</div>
                <div className="text-xs text-muted-foreground mt-1">{p.description}</div>
                <div className="text-xs mt-2">{p.capacity === 1 ? "Exclusive: one advertiser per month" : `Rotation: up to ${p.capacity} advertisers share it`}</div>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h3 className="font-serif text-xl mb-3">2. Edition</h3>
          <div className="flex flex-wrap gap-2">
            {[...EDITIONS.map((e) => ({ id: e.id as Edition | "all", label: e.label })), { id: "all" as const, label: "All three editions" }].map((o) => (
              <Button key={o.id} type="button" variant={scope === o.id ? "default" : "outline"} onClick={() => { setScope(o.id); setMonth(null); }}>{o.label}</Button>
            ))}
          </div>
          {pl.id === "section" && (
            <div className="grid sm:grid-cols-3 gap-3 mt-3">
              {editions.map((e) => (
                <label key={e} className="text-sm">{editionLabel(e)} section
                  <select className="w-full h-10 border border-input bg-transparent px-2" value={slotFor(e)} onChange={(ev) => { setSlots({ ...slots, [e]: ev.target.value }); setMonth(null); }}>
                    {pl.slots[e].map((s) => <option key={s} value={s}>{SLOT_LABEL[s] ?? s}</option>)}
                  </select>
                </label>
              ))}
            </div>
          )}
        </section>
        <section>
          <h3 className="font-serif text-xl mb-3">3. Month</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" data-testid="banner-months">
            {months.map((m) => {
              const n = left(m);
              const ok = monthBookable(m, now, deadlineDays) && n > 0;
              return (
                <button key={m} type="button" disabled={!ok} onClick={() => setMonth(m)}
                  className={`border p-2 text-left text-sm disabled:opacity-40 ${month === m ? "border-2 border-[hsl(var(--ink))]" : "border-[hsl(var(--ink)/0.3)]"}`}>
                  <div className="font-semibold">{monthName(m)}</div>
                  <div className="text-xs">{n > 0 ? `${n} of ${pl.capacity} available` : "Sold out"}</div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-2">Campaigns run for whole calendar months only. The current month cannot be booked.</p>
        </section>
      </div>
      <aside className="border-2 border-[hsl(var(--ink))] p-4 h-fit space-y-3 text-sm" data-testid="banner-summary">
        <div className="text-[10px] uppercase tracking-widest">Your booking</div>
        <div className="font-serif text-lg font-bold">{pl.name}</div>
        <div>{scope === "all" ? "Cyprus, Greece and International" : editionLabel(scope)}{pl.id === "section" && ` · ${editions.map((e) => SLOT_LABEL[slotFor(e)!] ?? slotFor(e)).join(", ")}`}</div>
        {win && month ? (
          <>
            <div><strong>Starts</strong> {fmt(win.start)}<br /><strong>Ends</strong> {fmt(win.end)} <span className="text-xs">(Cyprus time)</span></div>
            <div><strong>Artwork approved by</strong> {new Date(`${creativeDeadline(month, deadlineDays)}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}</div>
          </>
        ) : <div className="text-muted-foreground">Choose a month.</div>}
        <div className="border border-dashed border-[hsl(var(--ink)/0.5)] p-2 text-xs">
          <div className="font-semibold mb-1">Artwork you'll need</div>
          Desktop {pl.desktop_size}<br />Mobile {pl.mobile_size}<br />JPG/PNG/WebP, up to {pl.max_kb} KB each, plus a link and alt text.
        </div>
        <div aria-hidden className="border border-[hsl(var(--ink)/0.3)] p-2">
          <div className="h-2 w-1/2 mx-auto bg-[hsl(var(--ink)/0.6)] mb-1" />
          <div className={`bg-primary/30 border border-primary mx-auto ${pl.id === "article" ? "h-6 w-2/3 mt-6" : "h-5 w-full"}`} />
          <div className="grid grid-cols-3 gap-1 mt-1">{[0, 1, 2].map((i) => <div key={i} className="h-8 bg-[hsl(var(--ink)/0.1)]" />)}</div>
          <div className="text-[10px] text-center mt-1">Where it appears</div>
        </div>
        <div className="flex justify-between text-base border-t border-[hsl(var(--ink))] pt-2"><span>Total</span><strong>{euro(total)}</strong></div>
        <div className="text-xs text-muted-foreground">VAT for your country is shown at checkout before you pay.</div>
        {signedIn ? (
          <Button className="w-full" disabled={!month}
            onClick={() => month && onCheckout({ kind: "banner", placementId: pl.id, editions, slots: Object.fromEntries(editions.map((e) => [e, slotFor(e)!])), month, title: `${pl.name} · ${monthName(month)}` })}>
            Book and pay
          </Button>
        ) : <Button className="w-full" onClick={onSignIn}>Sign in to book</Button>}
        <div className="text-xs text-muted-foreground">Your place is held for about 30 minutes while you pay.</div>
      </aside>
    </div>
  );
}
