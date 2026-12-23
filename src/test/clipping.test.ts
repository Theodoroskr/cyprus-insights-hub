import { describe,it,expect } from 'vitest';
import { clippingInput,phraseList,previousClippingDay,clippingDay,validClippingDates,keywordShares,clippingText,type ClippingRow } from '@/lib/clipping';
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
});
