import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { requireTrustedCaller, deniedResponse } from '../_shared/requireTrustedCaller.ts';
import { linkedinTextPost } from '../_shared/socialPublish.ts';
import { z } from 'npm:zod@3.25.76';
import { carouselMonday } from './carouselRules.ts';
import { weeklyCarousel } from './weeklyCarousel.ts';
import { briefClock, dueBrief, regulatoryPicks, tenderPicks, regulatoryMessage, procurementMessage, type RegulatoryRow, type TenderRow } from '../_shared/executiveBriefs.ts';
const json = (data: unknown, status=200) => new Response(JSON.stringify(data), { status, headers: {...corsHeaders, 'Content-Type':'application/json'} });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers:corsHeaders});
  const url = Deno.env.get('SUPABASE_URL'), key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return json({error:'Publishing configuration missing'},500);
  const sb = createClient(url,key);
  let admin = false;
  if (authenticateCronRequest(req) !== null) {
    const caller = await requireTrustedCaller(req,sb);
    if (!caller.ok) return deniedResponse(caller,corsHeaders);
    admin = caller.via === 'admin';
  }
  const parsed=z.object({action:z.enum(['preview','run','send_now','check_upload']),kind:z.enum(['regulatory','procurement','carousel'])}).strict().safeParse(await req.json().catch(()=>null));
  if(!parsed.success)return json({error:'Invalid action or briefing kind'},400);
  const body=parsed.data;
  if (body.action !== 'run' && !admin) return json({error:'Admins only'},403);
  if(body.action==='check_upload'&&body.kind!=='carousel')return json({error:'Document checks require carousel kind'},400);
  try {
    const now = new Date(), kind = body.kind;
    const {data:s,error:se} = await sb.from('linkedin_autopost_settings').select('*').eq('id',true).maybeSingle();
    if (se) throw se;
    if (!s?.enabled || !s.executive_briefs_enabled || !s.organization_urn) return json({posted:0,reason:'Executive briefings are off'});
    if(body.kind==='carousel') {
      if(!['preview','check_upload'].includes(body.action))return json({error:'Carousel delivery uses the scheduled Monday slot only'},400);
      return json(await weeklyCarousel(sb,s,true,now,body.action==='check_upload'));
    }
    if (body.action === 'run' && dueBrief(now) !== kind) return json({posted:0,reason:'Outside briefing slot'});
    if(kind==='regulatory'&&s.weekly_carousels_enabled&&carouselMonday(briefClock(now).date)) {
      if(body.action==='send_now')return json({posted:0,reason:'Monday morning is reserved for the scheduled weekly carousel'});
      return json(await weeklyCarousel(sb,s,body.action==='preview',now));
    }
    const {data:history,error:he} = await sb.from('linkedin_executive_briefs').select('source_ids,kind,local_date,status').eq('organization_urn',s.organization_urn).order('created_at',{ascending:false}).limit(1000);
    if (he) throw he;
    const used = new Set<string>((history ?? []).filter(r => r.kind === kind).flatMap(r => r.source_ids));
    let message: string, ids: string[];
    if (kind === 'regulatory') {
      const {data,error} = await sb.from('compliance_items').select('id,slug,status,is_test,authority,title_en,summary_en,publication_date,canonical_url,auto_published,action_en,audience,deadline_date,change_pending').eq('status','published').eq('is_test',false).gte('publication_date',new Date(now.getTime()-21*86400000).toISOString().slice(0,10)).order('publication_date',{ascending:false}).limit(200);
      if (error) throw error;
      const picks = regulatoryPicks((data ?? []) as RegulatoryRow[],used,now);
      while (picks.length && regulatoryMessage(picks,now).length > 2800) picks.pop();
      ids = picks.map(r => r.id); message = regulatoryMessage(picks,now);
    } else {
      const {data,error} = await sb.from('gr_procurement_notices').select('id,kind,title,title_en,authority_name,authority_name_en,deadline_at,cancelled,superseded_by,official_url,value_without_vat,currency').eq('kind','tender').eq('cancelled',false).is('superseded_by',null).gt('deadline_at',now.toISOString()).order('deadline_at').limit(300);
      if (error) throw error;
      const picks = tenderPicks((data ?? []) as TenderRow[],used,now);
      while (picks.length && procurementMessage(picks,now).length > 2800) picks.pop();
      ids = picks.map(r => r.id); message = procurementMessage(picks,now);
    }
    if (body.action === 'preview') return json({kind,message:ids.length ? message : null,source_ids:ids,reason:ids.length ? undefined : 'No new eligible records'});
    if (!ids.length) return json({posted:0,reason:'No new eligible records'});
    // Reserve before calling LinkedIn. Never blindly retry ambiguous provider outcomes.
    const {data:claim,error:ce} = await sb.from('linkedin_executive_briefs').insert({organization_urn:s.organization_urn,local_date:briefClock(now).date,kind,message,source_ids:ids}).select('id').single();
    if (ce?.code === '23505') return json({posted:0,reason:'This briefing slot already ran'});
    if (ce) throw ce;
    try {
      const id = await linkedinTextPost(s.organization_urn,message);
      const {error} = await sb.from('linkedin_executive_briefs').update({status:'posted',post_id:id}).eq('id',claim.id);
      if (error) throw error;
      return json({posted:1,kind,post_id:id});
    } catch(e) {
      const error = e instanceof Error ? e.message : String(e);
      await sb.from('linkedin_executive_briefs').update({status:'failed',error:error.slice(0,1000)}).eq('id',claim.id);
      return json({error,kind},502);
    }
  } catch(e) { return json({error:e instanceof Error ? e.message : String(e)},500); }
});
