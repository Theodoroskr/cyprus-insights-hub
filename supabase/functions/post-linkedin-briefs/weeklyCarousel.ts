import { CAROUSEL_TOPICS, eligibleSeries, carouselFingerprint, carouselCaption, type SeriesPoint, type CarouselData } from './carouselRules.ts';
import { carouselPdf } from './carouselPdf.ts';
import { linkedinDocumentPost, linkedinDocumentUpload } from '../_shared/socialPublish.ts';
import { SITE_URL } from '../_shared/facebookPosting.ts';
import { briefClock } from '../_shared/executiveBriefs.ts';
import { taggedSocialUrl } from '../_shared/socialLinks.ts';
async function series(dataset:string,filters:Record<string,string>,geo:string):Promise<SeriesPoint[]> {
  const url=new URL(`https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/${dataset}`);
  for(const [k,v] of Object.entries({...filters,geo,lang:'EN',sinceTimePeriod:'2025-01'}))url.searchParams.set(k,v);
  const res=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!res.ok)throw new Error(`Eurostat [${res.status}]: ${await res.text()}`);
  const j=await res.json();if(!j.id||!j.value||!j.dimension?.time)throw new Error('Invalid Eurostat series');
  if(j.id.some((id:string,i:number)=>id!=='time'&&j.size[i]!==1))throw new Error('Eurostat response contains multiple series');
  const time=j.dimension.time.category.index;
  return Object.entries(time).map(([period,index])=>({period,value:typeof j.value[index as number]==='number'?j.value[index as number]:NaN,flag:j.status?.[index as number]??''}));
}
export async function weeklyCarousel(sb:any,s:any,preview:boolean,now:Date,checkUpload=false) {
  const {data:history,error:he}=await sb.from('linkedin_executive_briefs').select('carousel_fingerprint,carousel_snapshot').eq('organization_urn',s.organization_urn).not('carousel_fingerprint','is',null).order('created_at',{ascending:false});if(he)throw he;
  const used=new Set((history??[]).map((h:any)=>h.carousel_fingerprint));
  const previous=(history??[])[0]?.carousel_snapshot?.code;
  const start=CAROUSEL_TOPICS.findIndex(t=>t.code===previous)+1;
  let data:CarouselData|null=null;const problems:string[]=[];
  for(let n=0;n<CAROUSEL_TOPICS.length;n++) {
    const t=CAROUSEL_TOPICS[(start+n)%CAROUSEL_TOPICS.length];
    try {
      const [cy,eu]=await Promise.all([series(t.dataset,t.filters,'CY'),series(t.dataset,t.filters,'EU27_2020')]);
      const points=eligibleSeries(cy,eu,now);if(!points){problems.push(`${t.code}: missing, stale or unmatched data`);continue;}
      const candidate={...t,...points,source:`https://ec.europa.eu/eurostat/databrowser/view/${t.dataset}/default/table?lang=en`,link:taggedSocialUrl(`${SITE_URL}/public-opinion-barometer?lang=en`, 'linkedin', 'cyprus_in_numbers_weekly', `${briefClock(now).date}_${t.code}_${points.cy.period}`)};
      if(used.has(carouselFingerprint(candidate))){problems.push(`${t.code}: already used`);continue;}data=candidate;break;
    }catch(e){problems.push(`${t.code}: ${e instanceof Error?e.message:String(e)}`);}
  }
  if(!data){
    if(!preview){const {error}=await sb.from('linkedin_autopost_settings').update({last_run_at:now.toISOString(),last_error:`Weekly carousel skipped: ${problems.join('; ')}`.slice(0,1000)}).eq('id',true).eq('organization_urn',s.organization_urn);if(error)throw error;}
    return {posted:0,reason:'No fresh verified carousel data; weekly slot skipped',details:problems};
  }
  const message=carouselCaption(data);const bytes=await carouselPdf(data);
  if(checkUpload)return {posted:0,document_urn:await linkedinDocumentUpload(s.organization_urn,bytes,async()=>{}),reason:'LinkedIn accepted and processed the PDF. No public post created.'};
  if(preview)return {message,snapshot:data,pdf_base64:btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')),reason:'Preview only; nothing posted'};
  const {data:claim,error}=await sb.from('linkedin_executive_briefs').insert({organization_urn:s.organization_urn,local_date:briefClock(now).date,kind:'regulatory',message,source_ids:[data.code],carousel_fingerprint:carouselFingerprint(data),carousel_snapshot:data}).select('id').single();
  if(error?.code==='23505')return {posted:0,reason:'This weekly edition or morning slot already ran'};if(error)throw error;
  try {
    const post=await linkedinDocumentPost(s.organization_urn,message,`${data.title} | Cyprus ${data.cy.period}`,bytes,async urn=>{const {error}=await sb.from('linkedin_executive_briefs').update({document_urn:urn}).eq('id',claim.id);if(error)throw error;});
    const {error}=await sb.from('linkedin_executive_briefs').update({status:'posted',post_id:post}).eq('id',claim.id);if(error)throw error;
    return {posted:1,post_id:post,kind:'weekly_carousel'};
  }catch(e){const error=e instanceof Error?e.message:String(e);await sb.from('linkedin_executive_briefs').update({status:'failed',error:error.slice(0,1000)}).eq('id',claim.id);throw new Error(error);}
}