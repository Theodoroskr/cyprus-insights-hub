import { SITE_URL } from './facebookPosting.ts';
import { readsInEnglish } from './kimdisEnglish.ts';
export type BriefKind = 'regulatory' | 'procurement';
export function briefClock(now: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Nicosia', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const get = (key: string) => parts.find(p => p.type === key)?.value ?? '';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
}
export function dueBrief(now: Date): BriefKind | null {
  const { time } = briefClock(now);
  return time === '08:30' ? 'regulatory' : time === '13:30' ? 'procurement' : null;
}
export interface RegulatoryRow {
  id: string; slug: string | null; status: string; is_test: boolean; authority: string;
  title_en: string | null; summary_en: string | null; publication_date: string | null;
  canonical_url: string | null; auto_published: boolean; action_en: string | null; audience: string[] | null;
  deadline_date: string | null; change_pending: boolean;
}
export interface TenderRow {
  id: string; kind: string; title: string; title_en: string | null; authority_name: string;
  authority_name_en: string | null; deadline_at: string | null; cancelled: boolean;
  superseded_by: string | null; official_url: string | null; value_without_vat: number | null; currency: string | null;
}
const clean = (s: string, max: number) => {
  const text = s.replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  const cut = text.slice(0,max-1), space = cut.lastIndexOf(' ');
  return `${space > 0 ? cut.slice(0,space) : cut}…`;
};
const official = (s: string | null) => { try { return !!s && new URL(s).protocol === 'https:'; } catch { return false; } };
export function regulatoryPicks(rows: RegulatoryRow[], used: Set<string>, now: Date) {
  const day = briefClock(now).date;
  const since = new Date(now.getTime() - 21 * 86400000).toISOString().slice(0, 10);
  return rows.filter(r => r.status === 'published' && !r.is_test && !r.change_pending && !used.has(r.id)
    && r.publication_date && r.publication_date >= since && r.publication_date <= day
    && r.title_en?.trim() && r.summary_en?.trim() && official(r.canonical_url))
    .sort((a,b) => (b.publication_date ?? '').localeCompare(a.publication_date ?? '')).slice(0,3);
}
export function tenderPicks(rows: TenderRow[], used: Set<string>, now: Date) {
  return rows.filter(r => r.kind === 'tender' && !r.cancelled && !r.superseded_by && !used.has(r.id)
    && r.deadline_at && Date.parse(r.deadline_at) > now.getTime() && official(r.official_url)
    && r.title_en?.trim() && r.authority_name_en?.trim()
    && readsInEnglish(r.title_en, r.title) && readsInEnglish(r.authority_name_en, r.authority_name))
    .sort((a,b) => Date.parse(a.deadline_at ?? '') - Date.parse(b.deadline_at ?? '')).slice(0,3);
}
export function regulatoryMessage(rows: RegulatoryRow[], now: Date) {
  return [`CYPRUS & EU REGULATORY BRIEF | ${briefClock(now).date}`, ...rows.map((r, i) => {
    const link = `${SITE_URL}/compliance/regulatory-updates/${encodeURIComponent(r.slug ?? r.id)}?utm_source=linkedin&utm_medium=social&utm_campaign=executive_regulatory`;
    const lines = [`${i+1}. ${r.authority}: ${clean(r.title_en ?? '', 160)}`, clean(r.summary_en ?? '', 320)];
    if (r.auto_published) lines.push('Not yet reviewed by an editor.');
    else { if (r.audience?.length) lines.push(`For: ${r.audience.join(', ')}`); if (r.action_en?.trim()) lines.push(`Action: ${clean(r.action_en, 180)}`); }
    if (r.deadline_date) lines.push(`Source deadline: ${r.deadline_date}`);
    lines.push(`Official source: ${r.canonical_url}`, `Details: ${link}`);
    return lines.join('\n');
  }), 'Public information, not legal advice. Follow BusinessHub.cy for regulatory intelligence.'].join('\n\n');
}
export function procurementMessage(rows: TenderRow[], now: Date) {
  return [`GREECE PUBLIC TENDERS RADAR | ${briefClock(now).date}`, ...rows.map((r,i) => {
    const deadline = new Date(r.deadline_at ?? '').toLocaleString('en-GB', { timeZone:'Europe/Athens', dateStyle:'medium', timeStyle:'short' });
    return [`${i+1}. ${clean(r.title_en ?? '', 180)}`, `Buyer: ${clean(r.authority_name_en ?? '', 140)}`,
      `Budget (ex VAT): ${r.value_without_vat === null ? 'Not stated' : `${Number(r.value_without_vat).toLocaleString('en-GB')} ${r.currency ?? 'EUR'}`}`,
      `Deadline: ${deadline} (Athens time)`, `Official notice: ${r.official_url}`].join('\n');
  }), `Browse open opportunities: ${SITE_URL}/greece/opportunities?lang=en&utm_source=linkedin&utm_medium=social&utm_campaign=executive_procurement`, 'English summaries; the official Greek notice governs.'].join('\n\n');
}
