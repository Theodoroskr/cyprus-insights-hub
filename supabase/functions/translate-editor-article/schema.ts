import { z } from "npm:zod@3.25.76";

export const translationFields = ["headline", "summary", "body", "whatHappened", "whyItMatters", "whatToDo"] as const;
export const articleTextSchema = z.object({
  headline: z.string().max(1000),
  summary: z.string().max(8000),
  body: z.string().max(60000),
  whatHappened: z.string().max(15000),
  whyItMatters: z.string().max(15000),
  whatToDo: z.string().max(15000),
}).strict();
export const translationRequestSchema = z.object({
  sourceLanguage: z.enum(["en", "el"]),
  text: articleTextSchema,
}).strict().refine(({ text }) => Boolean(text.body.trim() || text.whatHappened.trim()), {
  message: "Add story text or What happened in the source language first.",
});
export type ArticleTranslation = z.infer<typeof articleTextSchema>;