import { describe, it, expect } from 'vitest';
import { dueBrief, regulatoryMessage, regulatoryPicks, tenderPicks, type RegulatoryRow, type TenderRow } from '../../supabase/functions/_shared/executiveBriefs';
const now = new Date('2026-12-06T06:30:00Z');
const regulatory: RegulatoryRow = {id:'r',slug:'r',status:'published',is_test:false,authority:'CySEC',title_en:'Circular',summary_en:'Published update',publication_date:'2026-12-05',canonical_url:'https://www.cysec.gov.cy',auto_published:false,action_en:null,audience:[],deadline_date:null,change_pending:false};
const tender: TenderRow = {id:'t',kind:'tender',title:'Official title',title_en:'IT services',authority_name:'Buyer',authority_name_en:'Buyer',deadline_at:'2026-12-20T10:00:00Z',cancelled:false,superseded_by:null,official_url:'https://cerpp.eprocurement.gov.gr',value_without_vat:null,currency:'EUR'};
describe('executive LinkedIn rules',()=> {
  it('posts regulatory at 08:30 Cyprus winter and summer',()=> {expect(dueBrief(now)).toBe('regulatory');expect(dueBrief(new Date('2026-07-06T05:30:00Z'))).toBe('regulatory');});
  it('posts procurement at 13:30 Cyprus winter and summer',()=> {expect(dueBrief(new Date('2026-12-06T11:30:00Z'))).toBe('procurement');expect(dueBrief(new Date('2026-07-06T10:30:00Z'))).toBe('procurement');});
  it('does not post at other times',()=> expect(dueBrief(new Date('2026-12-06T06:31:00Z'))).toBeNull());
  it('excludes drafts, tests, pending changes and already used records',()=> {expect(regulatoryPicks([regulatory],new Set(),now)).toHaveLength(1);for(const patch of [{status:'draft'},{is_test:true},{change_pending:true}]) expect(regulatoryPicks([{...regulatory,...patch}],new Set(),now)).toHaveLength(0);expect(regulatoryPicks([regulatory],new Set(['r']),now)).toHaveLength(0);});
  it('excludes expired, cancelled, superseded and untranslated tenders',()=> {expect(tenderPicks([tender],new Set(),now)).toHaveLength(1);for(const patch of [{deadline_at:'2026-12-01'},{cancelled:true},{superseded_by:'x'},{title_en:null},{title_en:'Διαγωνισμός υπηρεσιών'}]) expect(tenderPicks([{...tender,...patch}],new Set(),now)).toHaveLength(0);});
  it('keeps the full summary text without cut-offs',()=> {const long='Word '.repeat(120).trim();const m=regulatoryMessage([{...regulatory,summary_en:long,auto_published:true}],now);expect(m).toContain(long);expect(m).not.toContain('…');expect(m).toContain('Not yet reviewed by an editor.');});
});
