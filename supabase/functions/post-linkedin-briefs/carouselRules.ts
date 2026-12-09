export const CAROUSEL_TOPICS = [
  {code:'consumer_confidence',dataset:'ei_bsco_m',filters:{indic:'BS-CSMCI',s_adj:'SA',unit:'BAL'},title:'Consumer confidence',unit:'balance points',meaning:'A negative balance means pessimistic responses outweigh optimistic ones. This is an official consumer survey, not a BusinessHub opinion poll.',question:'How resilient is customer demand? Review sales forecasts and avoid treating sentiment as a prediction.'},
  {code:'economic_sentiment',dataset:'ei_bssi_m_r2',filters:{indic:'BS-ESI-I',s_adj:'SA'},title:'Economic sentiment',unit:'index points',meaning:'The indicator combines business and consumer surveys. Its long-run reference is 100; it is not a GDP growth rate.',question:'Does sentiment support your investment assumptions? Compare it with actual orders, cash flow and sector conditions.'},
  {code:'hicp_all',dataset:'prc_hicp_minr',filters:{coicop18:'TOTAL',unit:'RCH_A'},title:'Consumer price inflation',unit:'% year on year',meaning:'HICP measures annual consumer-price change. Lower inflation does not necessarily mean prices have fallen.',question:'Are pricing and wage assumptions current? Compare the headline rate with your own cost basket.'},
  {code:'unemployment',dataset:'une_rt_m',filters:{age:'TOTAL',s_adj:'SA',sex:'T',unit:'PC_ACT'},title:'Unemployment',unit:'% of labour force',meaning:'The seasonally adjusted unemployment rate measures unemployed people as a share of the labour force. It is not the share of all residents.',question:'What does the labour market mean for hiring? Check sector-specific skills availability rather than relying on the national average.'},
] as const;
export interface SeriesPoint {period:string;value:number;flag:string}
export interface CarouselData {code:string;title:string;unit:string;meaning:string;question:string;cy:SeriesPoint;previous:SeriesPoint;eu:SeriesPoint;source:string;link:string}
// One-off launch edition requested by the owner (Wed 9 Dec 2026); weekly Mondays thereafter.
export const CAROUSEL_LAUNCH_DATES=['2026-12-09'];
export function carouselMonday(date:string) { return CAROUSEL_LAUNCH_DATES.includes(date) || new Date(`${date}T12:00:00Z`).getUTCDay() === 1; }
export function previousMonth(period:string) { const [y,m]=period.split('-').map(Number); return `${m===1?y-1:y}-${String(m===1?12:m-1).padStart(2,'0')}`; }
export function eligibleSeries(cy:SeriesPoint[],eu:SeriesPoint[],now:Date) {
  const valid=(p:SeriesPoint)=> /^\d{4}-(0[1-9]|1[0-2])$/.test(p.period) && Number.isFinite(p.value) && !/[cdfu]/.test(p.flag);
  const rows=cy.filter(valid).sort((a,b)=>b.period.localeCompare(a.period));
  const latest=rows[0]; if(!latest) return null;
  const start=new Date(`${latest.period}-01T00:00:00Z`);
  if(start>now || now.getTime()-start.getTime()>75*86400000) return null;
  const previous=rows.find(p=>p.period===previousMonth(latest.period));
  const comparison=eu.find(p=>valid(p)&&p.period===latest.period);
  return previous&&comparison ? {cy:latest,previous,eu:comparison} : null;
}
export function carouselFingerprint(data:CarouselData) { return JSON.stringify([data.code,data.cy,data.previous,data.eu]); }
export function change(data:CarouselData) { return Math.round((data.cy.value-data.previous.value)*10)/10; }
export const number=(v:number)=>v.toFixed(1);
export const flagText=(flag:string)=>flag?flag.split('').map(f=>({p:'provisional',e:'estimated',b:'series break',r:'revised',s:'Eurostat estimate'}[f]??f)).join(', '):'no qualification';
export function carouselCaption(data:CarouselData) { return `CYPRUS IN NUMBERS | ${data.title}\n\nCyprus: ${number(data.cy.value)} ${data.unit} (${data.cy.period}). Previous month: ${number(data.previous.value)}. EU-27: ${number(data.eu.value)} for the same month.\n\n${data.meaning}\n\n${data.question}\n\nSwipe through the source-labelled slides.\nOfficial source: ${data.source}\nExplore the Cyprus Edition: ${data.link}\n\nFigures may be revised. Source flags are shown on the slides; no investment advice.`; }