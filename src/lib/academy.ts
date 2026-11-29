import { useEffect, useSyncExternalStore } from "react";

export type AcademyStatus = "draft" | "review" | "published" | "archived";
export type Programme = { id: string; slug: string; code: string; title_en: string; title_el: string; summary_en: string; summary_el: string; audience_en: string; audience_el: string; level: string; objectives_en: string[]; objectives_el: string[]; notice_en: string | null; notice_el: string | null; status: AcademyStatus; publish_at: string | null; sort_order: number };
export type Lesson = { id: string; programme_id: string; slug: string; title_en: string; title_el: string; summary_en: string; summary_el: string; body_en: string; body_el: string; preview_en: string; preview_el: string; objectives_en: string[]; objectives_el: string[]; level: string; minutes: number; calculator: string | null; stat_codes: string[]; resource_url: string | null; status: AcademyStatus; publish_at: string | null; sort_order: number; updated_at?: string };

export type Lang = "en" | "el";
const KEY = "bh-academy-lang";
const listeners = new Set<() => void>();
let current: Lang = typeof window !== "undefined" && (() => { try { return localStorage.getItem(KEY) === "el"; } catch { return false; } })() ? "el" : "en";
function setShared(l: Lang) {
  current = l; try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
  listeners.forEach((f) => f());
}
/** Shared language for Academy and Financial Literacy pages; every component on the page stays in sync. */
export function useAcademyLang(): [Lang, (l: Lang) => void] {
  const lang = useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => current, () => "en" as Lang);
  useEffect(() => { document.documentElement.lang = lang; return () => { document.documentElement.lang = "en"; }; }, [lang]);
  return [lang, setShared];
}

/** Pick the Greek field when chosen and filled; otherwise English. */
export function pick<T extends Record<string, unknown>>(row: T, field: string, lang: Lang): string {
  const el = row[`${field}_el`]; const en = row[`${field}_en`];
  return (lang === "el" && typeof el === "string" && el.trim() ? el : (en as string)) ?? "";
}
export const hasGreek = (row: Record<string, unknown>, field: string) => typeof row[`${field}_el`] === "string" && (row[`${field}_el`] as string).trim().length > 0;

/** Mirrors the database rule: visible when published and its publish date has passed. */
export function isLive(row: { status: string; publish_at: string | null }, now = new Date()): boolean {
  return row.status === "published" && (!row.publish_at || new Date(row.publish_at) <= now);
}

export const LEVEL_LABEL: Record<string, { en: string; el: string }> = {
  beginner: { en: "Beginner", el: "Αρχάριο" }, intermediate: { en: "Intermediate", el: "Μεσαίο" }, advanced: { en: "Advanced", el: "Προχωρημένο" },
};
export const T = {
  academy: { en: "Financial Literacy Academy", el: "Ακαδημία Χρηματοοικονομικού Αλφαβητισμού" },
  lessons: { en: "lessons", el: "μαθήματα" },
  minutes: { en: "min", el: "λεπτά" },
  audience: { en: "For", el: "Για" },
  objectives: { en: "You will learn to", el: "Θα μάθετε να" },
  start: { en: "Start programme", el: "Έναρξη προγράμματος" },
  next: { en: "Next lesson", el: "Επόμενο μάθημα" },
  prev: { en: "Previous", el: "Προηγούμενο" },
  back: { en: "All programmes", el: "Όλα τα προγράμματα" },
  greekPending: { en: "", el: "Η ελληνική μετάφραση αυτού του μαθήματος ετοιμάζεται. Εμφανίζεται το αγγλικό κείμενο." },
  free: { en: "Free with a company account", el: "Δωρεάν με εταιρικό λογαριασμό" },
  official: { en: "Official figures", el: "Επίσημα στοιχεία" },
  empty: { en: "The first programmes are being reviewed and will appear here soon.", el: "Τα πρώτα προγράμματα ελέγχονται και θα εμφανιστούν σύντομα." },
} as const;

/** A lesson page is public only when the programme and the lesson are both live. */
export const lessonIsPublic = (p: { status: string; publish_at: string | null }, l: { status: string; publish_at: string | null }, now = new Date()) => isLive(p, now) && isLive(l, now);

/** Admin publishing check for one programme. */
export function programmeCheck(p: { status: string; publish_at: string | null }, lessons: { status: string; publish_at: string | null }[], now = new Date()) {
  const eligible = lessons.filter((l) => lessonIsPublic(p, l, now)).length;
  const publishedLessons = lessons.filter((l) => l.status === "published").length;
  const hiddenByDraft = p.status !== "published" && publishedLessons > 0;
  return { eligible, publishedLessons, hiddenByDraft };
}

/** Lesson ↔ SME tool links (programme slug/lesson slug → tool id on /sme/tools). */
export const LESSON_TOOLS: Record<string, { tool: "cash-flow-runway" | "late-payment-impact" | "funding-readiness"; en: string; el: string }> = {
  "financial-literacy-for-entrepreneurs/business-cash-flow": { tool: "cash-flow-runway", en: "Cash Flow Runway Calculator", el: "Υπολογιστής διάρκειας ταμειακών διαθεσίμων" },
  "financial-literacy-for-entrepreneurs/managing-overdue-receivables": { tool: "late-payment-impact", en: "Late Payment Impact Calculator", el: "Υπολογιστής κόστους καθυστερημένων πληρωμών" },
  "financial-literacy-for-entrepreneurs/financial-planning-for-business": { tool: "funding-readiness", en: "Funding Readiness Checklist", el: "Λίστα ετοιμότητας χρηματοδότησης" },
};
export const TOOL_LESSON = Object.fromEntries(Object.entries(LESSON_TOOLS).map(([k, v]) => [v.tool, k])) as Record<string, string>;
