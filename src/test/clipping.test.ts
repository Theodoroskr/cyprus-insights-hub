import { describe,it,expect } from 'vitest';
import { clippingInput,phraseList,previousClippingDay,clippingDay,validClippingDates,keywordShares,clippingText,combineClippingReports,isAlphaClippingList,type ClippingRow,type ClippingReport } from '@/lib/clipping';
describe('Client clipping requirements',()=>{
 it('keeps Greek and English phrases and removes duplicate inputs',()=>expect(phraseList('Bank of Cyprus, Τράπεζα Κύπρου\nBank of Cyprus')).toEqual(['Bank of Cyprus','Τράπεζα Κύπρου']));
 const base={name:'Bank monitoring',keywords:['Bank of Cyprus'],excluded_keywords:[],market:'cy',source_language:'el',reading_language:'en'};
 it('accepts Cyprus-only Greek-source monitoring in English',()=>expect(clippingInput.parse(base).market).toBe('cy'));
 it('accepts Greece-only English-source monitoring in Greek',()=>expect(clippingInput.parse({...base,market:'gr',source_language:'en',reading_language:'el'}).market).toBe('gr'));
 it('rejects no keywords',()=>expect(clippingInput.safeParse({...base,keywords:[]}).success).toBe(false));
 it('rejects international-only scope',()=>expect(clippingInput.safeParse({...base,market:'intl'}).success).toBe(false));
 it('uses Cyprus date rather than UTC at midnight',()=>expect(clippingDay(new Date('2026-12-22T22:30:00Z'))).toBe('2026-12-23'));
 it('daily report covers yesterday in Cyprus',()=>expect(previousClippingDay(new Date('2026-12-22T22:30:00Z'))).toBe('2026-12-22'));
 it('rejects reversed dates',()=>expect(validClippingDates('2026-12-23','2026-12-01')).toBe(false));
 it('rejects impossible dates',()=>expect(validClippingDates('2026-02-31','2026-03-05')).toBe(false));
 it('supports inclusive one-day reports',()=>expect(validClippingDates('2026-12-23','2026-12-23')).toBe(true));
 it('keyword shares are based on mentions not story totals',()=>expect(keywordShares({bank:3,competitor:1})).toEqual([{keyword:'bank',count:3,share:75},{keyword:'competitor',count:1,share:25}]));
 it('Greek reports use translated text',()=>expect(clippingText({title:'English',title_el:'Ελληνικά',summary:'EN',summary_el:'EL',reason_en:'reason',reason_el:'λόγος'} as ClippingRow,'el').title).toBe('Ελληνικά'));
 it('labels fallback when Greek is absent',()=>expect(clippingText({title:'English',title_el:null} as ClippingRow,'el').fallback).toBe(true));
 it('groups Alpha Bank lists without including other clients',()=>{
  expect(isAlphaClippingList({name:'Alpha Bank Cyprus'})).toBe(true);
  expect(isAlphaClippingList({name:'Alpha Bank Cyprus — Competitor intelligence'})).toBe(true);
  expect(isAlphaClippingList({name:'Alpha Bank Cyprus competitor client'})).toBe(false);
 });
 it('combines all lists while retaining separate assessments and corrections for a shared story',()=>{
  const row={id:'a',article_id:'story',published_at:'2026-12-19T10:00:00Z',tone:'positive',matched_keywords:['ECB'],corrected:true,reason_en:'Client correction'} as ClippingRow;
  const report=(rows:ClippingRow[])=>({from:'2026-12-14',to:'2026-12-20',rows,total:rows.length,tones:{},keywords:{}} as ClippingReport);
  const combined=combineClippingReports([{name:'Regulation',report:report([row])},{name:'Economy',report:report([{...row,id:'b',tone:'negative',corrected:false}])}],'2026-12-14','2026-12-20');
  expect(combined.total).toBe(2);expect(combined.tones).toEqual({positive:1,negative:1});expect(combined.keywords).toEqual({ECB:2});
  expect(combined.rows.map(r=>r.monitoring_list)).toEqual(['Regulation','Economy']);expect(combined.rows[0].reason_en).toBe('Client correction');expect(combined.rows[0].corrected).toBe(true);
 });
 it('counts a repeated clipping id once and orders recent clippings first',()=>{
  const row={id:'a',article_id:'story',published_at:'2026-12-19T10:00:00Z',tone:'unassessed',matched_keywords:['AML','AML']} as ClippingRow;
  const report={rows:[row,row,{...row,id:'b',published_at:'2026-12-20T10:00:00Z'}]} as ClippingReport;
  const result=combineClippingReports([{name:'Regulation',report}],'2026-12-14','2026-12-20');
  expect(result.total).toBe(2);expect(result.rows[0].id).toBe('b');expect(result.keywords.AML).toBe(2);
 });
});
