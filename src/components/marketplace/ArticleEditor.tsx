import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ARTICLE_LIMITS, EDITIONS, articleProblems, editionLanguages, wordCount, type Edition } from "@/lib/marketplace";
import { uploadMarketplaceImage } from "./upload";

export type SubmissionType = "sponsored" | "press_release";

export interface MpArticle {
  id?: string; status?: string; submission_type?: SubmissionType; edition: Edition; language: "en" | "el"; category: string | null; company_name: string | null;
  headline: string; summary: string; body: string; cover_url: string | null; cover_caption: string | null; cover_credit: string | null;
  extra_images: { url: string; caption?: string }[]; links: { url: string; label?: string }[]; editor_notes?: string | null;
  press_contact?: string | null; cna_article_id?: string | null;
}

export const emptyArticle = (edition: Edition = "cy", submissionType: SubmissionType = "sponsored"): MpArticle => ({
  edition, submission_type: submissionType, language: EDITIONS.find((e) => e.id === edition)!.defaultLanguage, category: null, company_name: null,
  headline: "", summary: "", body: "", cover_url: null, cover_caption: null, cover_credit: null, extra_images: [], links: [], press_contact: null,
});

const Count = ({ n, min, max, unit }: { n: number; min?: number; max: number; unit: string }) => (
  <span className={`text-xs ${n > max || (min !== undefined && n < min) ? "text-destructive" : "text-muted-foreground"}`}>
    {n} / {min !== undefined ? `${min}–` : ""}{max} {unit}
  </span>
);

export function ArticleEditor({ userId, categories, article, onClose }: {
  userId: string; categories: string[]; article: MpArticle | null; onClose: () => void;
}) {
  const qc = useQueryClient();
  const [a, setA] = useState<MpArticle | null>(article);
  useEffect(() => setA(article), [article]);
  const set = <K extends keyof MpArticle>(k: K, v: MpArticle[K]) => setA((p) => (p ? { ...p, [k]: v } : p));
  const isPr = a?.submission_type === "press_release";

  const save = async (): Promise<string> => {
    if (!a) throw new Error("Nothing to save");
    const row = {
      edition: a.edition, language: a.language, category: a.category, company_name: a.company_name, headline: a.headline,
      summary: a.summary, body: a.body, cover_url: a.cover_url, cover_caption: a.cover_caption, cover_credit: a.cover_credit,
      extra_images: a.extra_images, links: a.links, press_contact: isPr ? a.press_contact : null,
    };
    if (a.id) {
      const { error } = await supabase.from("mp_articles").update(row).eq("id", a.id);
      if (error) throw error;
      return a.id;
    }
    const { data, error } = await supabase.from("mp_articles").insert({
      ...row, user_id: userId, environment: envName(), submission_type: a.submission_type ?? "sponsored",
    }).select("id").single();
    if (error) throw error;
    setA((p) => (p ? { ...p, id: data.id } : p));
    return data.id;
  };

  const saveM = useMutation({
    mutationFn: save,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["mp-articles"] }); toast.success("Draft saved"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const submitM = useMutation({
    mutationFn: async () => {
      const id = await save();
      const { error } = await supabase.rpc("mp_submit_article", { p_id: id });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["mp-articles"] });
      toast.success(isPr ? "Press release sent for editorial review." : "Sent for editorial review. One credit is reserved.");
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const upload = async (file: File | undefined, apply: (url: string) => void) => {
    if (!file) return;
    try { apply(await uploadMarketplaceImage(userId, file)); } catch (e) { toast.error((e as Error).message); }
  };

  if (!a) return null;
  const problems = articleProblems(a);
  const locked = !!a.status && !["draft", "changes_requested"].includes(a.status);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif">{isPr ? "Free press release" : a.id ? "Edit sponsored article" : "New sponsored article"}</DialogTitle>
          <DialogDescription>
            {isPr
              ? "One per company, sent from an account with a confirmed company email address. Editors review every release; accepted releases are clearly labelled Press release, not Sponsored Content."
              : "Drafts can be incomplete. Limits apply when you submit. Published with a Sponsored Content label after editorial approval."}
          </DialogDescription>
        </DialogHeader>
        {a.editor_notes && a.status === "changes_requested" && (
          <div className="border border-[hsl(var(--ink)/0.4)] p-3 text-sm"><strong>Editor's notes:</strong> {a.editor_notes}</div>
        )}
        <fieldset disabled={locked} className="grid gap-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <Label htmlFor="mp-edition">Edition</Label>
              <select id="mp-edition" className="w-full h-10 border border-input bg-transparent px-2 text-sm" value={a.edition}
                onChange={(e) => { const ed = e.target.value as Edition; setA({ ...a, edition: ed, language: editionLanguages(ed).includes(a.language) ? a.language : editionLanguages(ed)[0] }); }}>
                {EDITIONS.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="mp-lang">Language</Label>
              <select id="mp-lang" className="w-full h-10 border border-input bg-transparent px-2 text-sm" value={a.language} onChange={(e) => set("language", e.target.value as "en" | "el")}>
                {editionLanguages(a.edition).map((l) => <option key={l} value={l}>{l === "en" ? "English" : "Greek"}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="mp-cat">Category</Label>
              <select id="mp-cat" className="w-full h-10 border border-input bg-transparent px-2 text-sm" value={a.category ?? ""} onChange={(e) => set("category", e.target.value || null)}>
                <option value="">Choose…</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <Label htmlFor="mp-company">Company name</Label>
            <Input id="mp-company" value={a.company_name ?? ""} onChange={(e) => set("company_name", e.target.value)} maxLength={160} />
          </div>
          {isPr && (
            <div>
              <Label htmlFor="mp-press-contact">Press contact (optional)</Label>
              <Input id="mp-press-contact" value={a.press_contact ?? ""} onChange={(e) => set("press_contact", e.target.value)} maxLength={200} placeholder="Name, email or phone" />
            </div>
          )}
          <div>
            <div className="flex justify-between"><Label htmlFor="mp-headline">Headline</Label><Count n={a.headline.length} max={ARTICLE_LIMITS.headline} unit="characters" /></div>
            <Input id="mp-headline" value={a.headline} onChange={(e) => set("headline", e.target.value)} maxLength={140} />
          </div>
          <div>
            <div className="flex justify-between"><Label htmlFor="mp-summary">Summary</Label><Count n={wordCount(a.summary)} max={ARTICLE_LIMITS.summaryWords} unit="words" /></div>
            <Textarea id="mp-summary" rows={3} value={a.summary} onChange={(e) => set("summary", e.target.value)} />
          </div>
          <div>
            <div className="flex justify-between"><Label htmlFor="mp-body">Body</Label><Count n={wordCount(a.body)} min={ARTICLE_LIMITS.bodyMin} max={ARTICLE_LIMITS.bodyMax} unit="words" /></div>
            <Textarea id="mp-body" rows={12} value={a.body} onChange={(e) => set("body", e.target.value)} />
          </div>
          <div className="border-t border-[hsl(var(--ink)/0.2)] pt-3 grid gap-3">
            <Label>Cover image</Label>
            {a.cover_url && <img src={a.cover_url} alt="" className="max-h-40 w-auto border" />}
            <Input type="file" accept="image/*" aria-label="Cover image file" onChange={(e) => upload(e.target.files?.[0], (u) => set("cover_url", u))} />
            <div className="grid sm:grid-cols-2 gap-3">
              <Input placeholder="Caption" aria-label="Cover caption" value={a.cover_caption ?? ""} onChange={(e) => set("cover_caption", e.target.value)} maxLength={200} />
              <Input placeholder="Photo credit" aria-label="Cover credit" value={a.cover_credit ?? ""} onChange={(e) => set("cover_credit", e.target.value)} maxLength={120} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Additional images (up to 2)</Label>
            <div className="flex flex-wrap gap-2">
              {a.extra_images.map((im, i) => (
                <div key={i} className="relative"><img src={im.url} alt="" className="h-20 w-auto border" />
                  <button type="button" className="absolute top-0 right-0 bg-background text-xs px-1" onClick={() => set("extra_images", a.extra_images.filter((_, j) => j !== i))}>×</button></div>
              ))}
            </div>
            {a.extra_images.length < 2 && <Input type="file" accept="image/*" aria-label="Additional image file" onChange={(e) => upload(e.target.files?.[0], (u) => set("extra_images", [...a.extra_images, { url: u }]))} />}
          </div>
          <div className="grid gap-2">
            <Label>External links (up to 2)</Label>
            {[0, 1].map((i) => (
              <Input key={i} placeholder="https://" aria-label={`External link ${i + 1}`} value={a.links[i]?.url ?? ""}
                onChange={(e) => { const l = [...a.links]; l[i] = { url: e.target.value }; set("links", l.filter((x) => x?.url)); }} />
            ))}
          </div>
        </fieldset>
        {!locked && problems.length > 0 && (
          <ul className="text-xs text-muted-foreground list-disc pl-5">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
        )}
        {!locked && (
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => saveM.mutate()} disabled={saveM.isPending}>Save draft</Button>
            <Button onClick={() => submitM.mutate()} disabled={submitM.isPending || problems.length > 0}>
              {isPr ? "Submit free press release" : "Submit for review (1 credit)"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function envName(): "sandbox" | "live" {
  const t = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN as string | undefined;
  return t?.startsWith("pk_live_") ? "live" : "sandbox";
}
