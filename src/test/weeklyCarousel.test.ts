import { describe,it,expect } from 'vitest';
import { carouselMonday,eligibleSeries,previousMonth,change,carouselFingerprint,type CarouselData } from '../../supabase/functions/post-linkedin-briefs/carouselRules';
const p=(period:string,value:number)=>({period,value,flag:''});
const now=new Date('2026-12-07T06:30:00Z');
describe('Weekly official-data LinkedIn carousel',()=>{
  it('uses Monday only so other daily briefings remain unchanged',()=>{expect(carouselMonday('2026-12-14')).toBe(true);expect(carouselMonday('2026-12-15')).toBe(false);expect(carouselMonday('2026-12-09')).toBe(true);expect(carouselMonday('2026-12-16')).toBe(false);});
  it('compares the same month in Cyprus and EU and the immediately preceding month',()=>{expect(eligibleSeries([p('2026-11',-23.4),p('2026-10',-21.6)],[p('2026-11',-16.5)],now)?.eu.value).toBe(-16.5);expect(eligibleSeries([p('2026-11',1),p('2026-09',2)],[p('2026-11',3)],now)).toBeNull();});
  it('skips missing, stale and future figures rather than inventing a slide',()=>{expect(eligibleSeries([p('2026-11',NaN)],[],now)).toBeNull();expect(eligibleSeries([p('2026-06',1),p('2026-05',2)],[p('2026-06',3)],now)).toBeNull();expect(eligibleSeries([p('2027-01',1),p('2026-12',2)],[p('2027-01',3)],now)).toBeNull();});
  it('never substitutes an older EU month',()=>{expect(eligibleSeries([p('2026-11',1),p('2026-10',2)],[p('2026-10',3)],now)).toBeNull();});
  it('rejects forecasts, confidential values and low-reliability data',()=>{for(const flag of ['f','c','u'])expect(eligibleSeries([{...p('2026-11',1),flag},p('2026-10',2)],[p('2026-11',3)],now)).toBeNull();});
  it('uses point changes, not a percentage change in negative sentiment',()=>{const d={code:'consumer_confidence',cy:p('2026-11',-23.4),previous:p('2026-10',-21.6),eu:p('2026-11',-16.5)} as CarouselData;expect(change(d)).toBe(-1.8);expect(carouselFingerprint(d)).not.toBe(carouselFingerprint({...d,cy:p('2026-12',-23.4)}));expect(previousMonth('2026-01')).toBe('2025-12');});
});