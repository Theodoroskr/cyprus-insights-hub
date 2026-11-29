import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Q = { sort_order: number; question_en: string; question_el: string; options_en: string[]; options_el: string[]; lesson_slug: string | null };

/** Certificate quiz: answers are checked by submit_academy_quiz on the server; onPassed issues the certificate. */
export function QuizDialog({ open, onOpenChange, programmeId, programmeSlug, lang, onPassed }: {
  open: boolean; onOpenChange: (o: boolean) => void; programmeId: string; programmeSlug: string; lang: "en" | "el"; onPassed: () => void;
}) {
  const el = lang === "el";
  const qs = useQuery({
    queryKey: ["academy-quiz", programmeId], enabled: open,
    queryFn: async () => { const { data, error } = await supabase.rpc("get_programme_quiz", { _programme_id: programmeId }); if (error) throw error; return (data ?? []) as unknown as Q[]; },
  });
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [wrong, setWrong] = useState<number[] | null>(null);
  const [busy, setBusy] = useState(false);
  const list = qs.data ?? [];
  const submit = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc("submit_academy_quiz", { _programme_id: programmeId, _answers: list.map((_, i) => answers[i] ?? -1) });
    setBusy(false);
    if (error) { setWrong(null); return; }
    const w = (data ?? []) as number[];
    if (w.length === 0) { onOpenChange(false); onPassed(); } else setWrong(w);
  };
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) { setWrong(null); } }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{el ? "Γρήγορο κουίζ" : "Quick quiz"}</DialogTitle>
          <DialogDescription>{el ? "Απαντήστε σωστά και στις 3 ερωτήσεις για να λάβετε τη βεβαίωσή σας." : "Answer all 3 questions correctly to get your certificate."}</DialogDescription>
        </DialogHeader>
        {qs.isLoading ? <p className="text-sm text-muted-foreground">{el ? "Φόρτωση…" : "Loading…"}</p>
          : qs.isError ? <p className="text-sm text-destructive">{el ? "Δεν ήταν δυνατή η φόρτωση του κουίζ." : "The quiz couldn't load. Please try again."}</p>
          : <div className="space-y-5">
            {list.map((q, i) => {
              const opts = el ? q.options_el : q.options_en; const missed = wrong?.includes(i);
              return (
                <fieldset key={q.sort_order} className={`space-y-2 rounded-md p-3 border ${missed ? "border-destructive" : "border-border"}`}>
                  <legend className="font-medium text-sm px-1">{i + 1}. {el ? q.question_el : q.question_en}</legend>
                  <RadioGroup value={answers[i]?.toString() ?? ""} onValueChange={(v) => { setAnswers((a) => ({ ...a, [i]: Number(v) })); setWrong((w) => w?.filter((x) => x !== i) ?? null); }}>
                    {opts.map((o, j) => (
                      <div key={j} className="flex items-start gap-2"><RadioGroupItem id={`q${i}-${j}`} value={String(j)} className="mt-0.5" /><Label htmlFor={`q${i}-${j}`} className="font-normal leading-snug">{o}</Label></div>
                    ))}
                  </RadioGroup>
                  {missed && <p className="text-sm text-destructive">{el ? "Δεν είναι σωστό. " : "Not quite. "}
                    {q.lesson_slug && <Link className="underline" to={`/financial-literacy/academy/${programmeSlug}/${q.lesson_slug}`}>{el ? "Ξαναδείτε το μάθημα" : "Review the lesson"}</Link>}</p>}
                </fieldset>
              );
            })}
            <Button className="w-full" onClick={submit} disabled={busy || list.length === 0 || list.some((_, i) => answers[i] === undefined)}>
              {busy ? (el ? "Έλεγχος…" : "Checking…") : wrong?.length ? (el ? "Δοκιμάστε ξανά" : "Try again") : (el ? "Υποβολή απαντήσεων" : "Submit answers")}
            </Button>
          </div>}
      </DialogContent>
    </Dialog>
  );
}
