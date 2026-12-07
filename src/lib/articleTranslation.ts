import type { ManualStoryInput } from "./manualStory";
import { translationFields, type ArticleTranslation } from "./articleTranslationSchema";

const greekFields = {
  headline: "headlineEl", summary: "summaryEl", body: "bodyEl",
  whatHappened: "whatHappenedEl", whyItMatters: "whyItMattersEl", whatToDo: "whatToDoEl",
} as const;

export function translationText(form: ManualStoryInput, language: "en" | "el"): ArticleTranslation {
  return Object.fromEntries(translationFields.map((key) => [key, form[language === "el" ? greekFields[key] : key] || ""])) as ArticleTranslation;
}

/** Only the target language changes; edition, issuer, contact and source text stay intact. */
export function applyArticleTranslation(form: ManualStoryInput, sourceLanguage: "en" | "el", translated: ArticleTranslation): ManualStoryInput {
  const patch = Object.fromEntries(translationFields.map((key) => [sourceLanguage === "en" ? greekFields[key] : key, translated[key]]));
  return { ...form, ...patch, originalLanguage: form.originalLanguage ?? sourceLanguage };
}