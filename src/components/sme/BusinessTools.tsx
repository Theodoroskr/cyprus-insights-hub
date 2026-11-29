import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CURRENCIES, FUNDING_CHECKS, cashRunway, fundingReadiness, latePaymentImpact, money, type Currency } from "@/lib/smeTools";
import { TOOL_LESSON } from "@/lib/academy";

export type ToolId = "cash-flow-runway" | "late-payment-impact" | "funding-readiness";
export const TOOLS: { id: ToolId; title: string; intro: string }[] = [
  { id: "cash-flow-runway", title: "Cash Flow Runway Calculator", intro: "How many months can your business keep going on the cash it has today?" },
  { id: "late-payment-impact", title: "Late Payment Impact Calculator", intro: "How much cash do late-paying customers tie up, and what does carrying it cost you?" },
  { id: "funding-readiness", title: "Funding Readiness Checklist", intro: "Are you ready to apply for a bank loan, investor money or a grant?" },
];

function Num({ id, label, value, set }: { id: string; label: string; value: number; set: (n: number) => void }) {
  return <div className="space-y-1"><Label htmlFor={id} className="text-xs">{label}</Label><Input id={id} type="number" min={0} inputMode="decimal" value={value} onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))} /></div>;
}
const Out = ({ label, value }: { label: string; value: string }) => <div className="rounded-md bg-muted p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="text-xl font-serif font-semibold">{value}</p></div>;

export function LessonLink({ tool }: { tool: ToolId }) {
  const path = TOOL_LESSON[tool];
  if (!path) return null;
  return <p className="text-sm"><Link to={`/financial-literacy/academy/${path}`} className="inline-flex items-center gap-1.5 underline"><BookOpen className="h-4 w-4" aria-hidden />Read the related Academy lesson</Link></p>;
}

export function BusinessTool({ id }: { id: ToolId }) {
  const [cur, setCur] = useState<Currency>("EUR");
  const [cash, setCash] = useState(60000); const [costs, setCosts] = useState(25000); const [rec, setRec] = useState(15000);
  const [sales, setSales] = useState(500000); const [agreed, setAgreed] = useState(30); const [actual, setActual] = useState(65); const [rate, setRate] = useState(8);
  const [ticks, setTicks] = useState<boolean[]>(FUNDING_CHECKS.map(() => false));
  const meta = TOOLS.find((t) => t.id === id)!;
  const r = cashRunway(cash, costs, rec);
  const lp = latePaymentImpact(sales, agreed, actual, rate);
  const fr = fundingReadiness(ticks);
  return (
    <Card id={id} className="scroll-mt-24"><CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
      <div><CardTitle className="font-serif">{meta.title}</CardTitle><p className="text-sm text-muted-foreground">{meta.intro}</p></div>
      {id !== "funding-readiness" && <Select value={cur} onValueChange={(v) => setCur(v as Currency)}><SelectTrigger className="w-28" aria-label="Currency"><SelectValue /></SelectTrigger><SelectContent>{CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>}
    </CardHeader><CardContent className="space-y-4">
      {id === "cash-flow-runway" && <>
        <div className="grid sm:grid-cols-3 gap-3"><Num id="rw-cash" label="Cash in the bank today" value={cash} set={setCash} /><Num id="rw-costs" label="Monthly costs (all payments out)" value={costs} set={setCosts} /><Num id="rw-rec" label="Monthly receipts (cash in)" value={rec} set={setRec} /></div>
        <div className="grid sm:grid-cols-2 gap-3"><Out label="Net monthly burn" value={r.burn > 0 ? money(r.burn, cur) : "Cash-positive"} /><Out label="Runway" value={r.months === Infinity ? "Not running down" : `${r.months.toFixed(1)} months`} /></div>
        <p className="text-xs text-muted-foreground">Runway = cash ÷ (monthly costs − monthly receipts). Under 6 months is a signal to act on costs, collections or funding now.</p>
      </>}
      {id === "late-payment-impact" && <>
        <div className="grid sm:grid-cols-4 gap-3"><Num id="lp-sales" label="Annual sales on credit" value={sales} set={setSales} /><Num id="lp-agreed" label="Agreed payment days" value={agreed} set={setAgreed} /><Num id="lp-actual" label="Actual average days to pay" value={actual} set={setActual} /><Num id="lp-rate" label="Your borrowing rate % a year" value={rate} set={setRate} /></div>
        <div className="grid sm:grid-cols-3 gap-3"><Out label="Days paid late" value={`${lp.extraDays}`} /><Out label="Cash tied up by late payers" value={money(lp.tiedUp, cur)} /><Out label="Yearly cost of carrying it" value={money(lp.annualCost, cur)} /></div>
        <p className="text-xs text-muted-foreground">Cash tied up = annual credit sales ÷ 365 × days late. Cost = that amount × your borrowing rate. EU law lets businesses claim statutory interest on late commercial payments; check the rules in your market.</p>
      </>}
      {id === "funding-readiness" && <>
        <ul className="space-y-2">{FUNDING_CHECKS.map((c, i) => <li key={c}><label className="flex items-start gap-2 text-sm"><Checkbox className="mt-0.5" checked={ticks[i]} onCheckedChange={(v) => setTicks((t) => t.map((x, j) => (j === i ? v === true : x)))} />{c}</label></li>)}</ul>
        <div className="grid sm:grid-cols-2 gap-3"><Out label="Readiness score" value={`${fr.score}/100`} /><Out label="Verdict" value={fr.band === "ready" ? "Ready to apply" : fr.band === "nearly" ? "Nearly there" : "Prepare first"} /></div>
        <p className="text-xs text-muted-foreground">Lenders and grant bodies differ; national funding programmes are listed with their market on the <Link to="/funding" className="underline">Funding page</Link>.</p>
      </>}
      <LessonLink tool={id} />
    </CardContent></Card>
  );
}
