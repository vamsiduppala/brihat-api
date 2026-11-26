import * as K from '../packages/knowledge/src/index.js';
import { computeChart, AstronomiaEphemeris } from '../packages/engine/src/index.js';
const c:any = computeChart({ date:'1997-04-11', time:'20:55', unknownTime:false, place:'Vizag', lat:17.6868, lng:83.2185, tzOffsetMinutes:330 } as any, new AstronomiaEphemeris());
console.log('nak', c.moonNakshatra, c.moonPada);
const k:any = K;
console.log(JSON.stringify(k.functionalNatureFor?.(7)));
console.log(JSON.stringify(k.getNakshatra?.(c.moonNakshatra)));
for (const g of ['mars','moon','saturn','jupiter','venus']) { const x=k.GRAHAS?.[g]; console.log(g, JSON.stringify({color:x?.color??x?.colour, metal:x?.metal, gem:x?.gem, sig:x?.significations?.slice?.(0,6)})); }
console.log(JSON.stringify(k.yogaKarakaFor?.(7) ?? k.YOGA_KARAKAS?.[7] ?? null));
