export const BLOG_TAG = "Cyprus business blog";
export const BLOG_TOPICS = [
  { slug: "regulations", tag: "Local regulations", label: "Local regulations", description: "Understand the rules affecting Cyprus businesses, with official sources and practical checklists.", href: "/compliance", resource: "Explore ComplianceHub" },
  { slug: "market-trends", tag: "Market trends", label: "Market trends", description: "Read economic signals, sector developments and market data without confusing facts with forecasts.", href: "/economy", resource: "Explore Cyprus economic data" },
  { slug: "startup-guides", tag: "Startup guides", label: "Startup guides", description: "Plan, launch and grow a Cyprus business with step-by-step guides and useful tools.", href: "/sme/tools", resource: "Open free business tools" },
] as const;
export function blogTopic(slug: string | null) { return BLOG_TOPICS.find(t => t.slug === slug); }
export function blogWeek(now: Date): string {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Nicosia", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - (d.getUTCDay()+6)%7); return d.toISOString().slice(0,10);
}
export function weeklyTopic(week: string) { return BLOG_TOPICS[Math.floor(Date.parse(week)/604800000)%BLOG_TOPICS.length]; }
export function blogPauseReason(status?: number): string {
  if (status === 402) return "AI credits unavailable. Restore credits, then resume drafting.";
  if (status === 403) return "AI access denied. Restore provider/workspace access before resuming.";
  if (status === 429) return "AI rate limit reached. An editor can resume at the next weekly run.";
  return "Draft generation failed or was refused. Review the last run before resuming; it will not be retried automatically.";
}
export const BLOG_SEO = { title: "Cyprus Business Blog — Regulations, Markets & Startups", description: "Practical Cyprus business articles on local regulations, market trends and starting a company. Source-linked guides reviewed by editors before publication." };
