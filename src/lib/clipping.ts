import { z } from 'zod';
export const phraseList = (value: string) => [...new Set(value.split(/[,\n]/).map(x=>x.trim()).filter(Boolean))];
export const clippingInput = z.object({name:z.string().trim().min(1).max(120),keywords:z.array(z.string().trim().min(2).max(120)).min(1).max(100),excluded_keywords:z.array(z.string().trim().min(2).max(120)).max(100),market:z.enum(['cy','gr','both']),source_language:z.enum(['en','el','both']),reading_language:z.enum(['en','el'])});
export type ClippingRow = {id:string;article_id:string;title:string;title_el:string|null;summary:string|null;summary_el:string|null;source_id:string;source_url:string;published_at:string;original_language:string|null;edition:string[];matched_keywords:string[];prominence:string;assessment_status:string;tone:string;reason_en:string|null;reason_el:string|null;corrected:boolean;monitoring_list?:string};
export type ClippingReport = {from:string;to:string;total:number;tones:Record<string,number>;keywords:Record<string,number>;rows:ClippingRow[]};
export const ALPHA_ALL_CLIPPINGS = 'alpha-bank-all';
export function isAlphaClippingList(list:{name:string}) { return list.name==='Alpha Bank Cyprus'||list.name.startsWith('Alpha Bank Cyprus — '); }
// Each list assesses its own subject. Keep these contexts separate, even for the same story.
export function combineClippingReports(reports:{name:string;report:ClippingReport}[],from:string,to:string):ClippingReport {
 const byId=new Map<string,ClippingRow>();
 for(const {name,report} of reports) for(const row of report.rows) byId.set(row.id,{...row,monitoring_list:name});
 const rows=[...byId.values()].sort((a,b)=>b.published_at.localeCompare(a.published_at)||a.id.localeCompare(b.id));
 const tones:Record<string,number>={},keywords:Record<string,number>={};
 for(const row of rows) { tones[row.tone]=(tones[row.tone]??0)+1;for(const keyword of new Set(row.matched_keywords))keywords[keyword]=(keywords[keyword]??0)+1; }
 return {from,to,total:rows.length,tones,keywords,rows};
}
export function parseClippingReport(value: unknown): ClippingReport {
 const row=z.object({id:z.string(),article_id:z.string(),title:z.string(),title_el:z.string().nullable(),summary:z.string().nullable(),summary_el:z.string().nullable(),source_id:z.string().nullable().transform(x=>x??'Unknown publisher'),source_url:z.string().nullable().transform(x=>x??''),published_at:z.string(),original_language:z.string().nullable(),edition:z.array(z.string()),matched_keywords:z.array(z.string()),prominence:z.string(),assessment_status:z.string(),tone:z.string(),reason_en:z.string().nullable(),reason_el:z.string().nullable(),corrected:z.boolean()});
 return z.object({from:z.string(),to:z.string(),total:z.number(),tones:z.record(z.number()),keywords:z.record(z.number()),rows:z.array(row)}).parse(value) as ClippingReport;
}
export function clippingDay(now=new Date()) { return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Nicosia',year:'numeric',month:'2-digit',day:'2-digit'}).format(now); }
export function previousClippingDay(now=new Date()) { return new Date(Date.parse(clippingDay(now)+'T12:00:00Z')-86400000).toISOString().slice(0,10); }
export function validClippingDates(from:string,to:string) { const date=/^\d{4}-\d{2}-\d{2}$/; return date.test(from)&&date.test(to)&&!Number.isNaN(Date.parse(from))&&!Number.isNaN(Date.parse(to))&&new Date(from).toISOString().slice(0,10)===from&&new Date(to).toISOString().slice(0,10)===to&&from<=to; }
export function clippingText(row:ClippingRow,lang:string) { return {title:lang==='el'&&row.title_el?row.title_el:row.title,summary:lang==='el'&&row.summary_el?row.summary_el:row.summary,reason:lang==='el'?(row.reason_el??row.reason_en):row.reason_en,fallback:lang==='el'&&!row.title_el}; }
export function keywordShares(counts:Record<string,number>) { const total=Object.values(counts).reduce((s,n)=>s+n,0); return Object.entries(counts).map(([keyword,count])=>({keyword,count,share:total?Math.round(count/total*100):0})); }
