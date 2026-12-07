import { describe, expect, it } from "vitest";
import { applyArticleTranslation, translationText } from "@/lib/articleTranslation";
import { EMPTY_STORY, storyRow } from "@/lib/manualStory";
import { translationRequestSchema } from "@/lib/articleTranslationSchema";

const en = { headline: "Branch opens", summary: "A new branch", body: "**Acme** opens on 7 December.", whatHappened: "", whyItMatters: "", whatToDo: "" };
const el = { headline: "Νέο κατάστημα", summary: "Ένα νέο κατάστημα", body: "Η **Acme** ανοίγει στις 7 Δεκεμβρίου.", whatHappened: "", whyItMatters: "", whatToDo: "" };

describe("editor article translation", () => {
  it("English to Greek preserves the original and edition, and saves Greek on Cyprus stories", () => {
    const source = { ...EMPTY_STORY, ...en, kind: "press_release" as const, issuer: "Acme" };
    const result = applyArticleTranslation(source, "en", el);
    expect(translationText(result, "en")).toEqual(en);
    expect(translationText(result, "el")).toEqual(el);
    expect(result.issuer).toBe("Acme");
    expect(storyRow(result)).toMatchObject({ edition: ["cy"], title_el: el.headline, original_language: "en", status: "draft" });
    expect(storyRow(result).body_el).toContain("Δελτίο Τύπου από: Acme");
  });
  it("Greek to English preserves Greek and saves English on Greece-only stories", () => {
    const source = { ...EMPTY_STORY, edition: "gr" as const, headlineEl: el.headline, summaryEl: el.summary, bodyEl: el.body };
    const result = applyArticleTranslation(source, "el", en);
    expect(translationText(result, "el")).toEqual(el);
    expect(storyRow(result)).toMatchObject({ edition: ["gr"], title: en.headline, body_markdown: en.body, title_el: el.headline, original_language: "el" });
  });
  it("rejects missing source text and overlarge inputs before calling AI", () => {
    expect(translationRequestSchema.safeParse({ sourceLanguage: "el", text: translationText(EMPTY_STORY, "el") }).success).toBe(false);
    expect(translationRequestSchema.safeParse({ sourceLanguage: "en", text: { ...en, body: "x".repeat(60001) } }).success).toBe(false);
    expect(translationRequestSchema.safeParse({ sourceLanguage: "en", text: en }).success).toBe(true);
  });
});