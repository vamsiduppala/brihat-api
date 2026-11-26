import * as K from '../packages/knowledge/src/index.js';
import { computeChart, AstronomiaEphemeris, navamsaSign } from '../packages/engine/src/index.js';
const S=['Ari','Tau','Gem','Can','Leo','Vir','Lib','Sco','Sag','Cap','Aqu','Pis'];
const c:any = computeChart({ date:'1999-04-24', time:'21:50', unknownTime:false, place:'Visakhapatnam', lat:17.6868, lng:83.2185, tzOffsetMinutes:330 } as any, new AstronomiaEphemeris());
const k:any=K;
console.log('lagna', S[c.lagnaSign], c.lagnaLong.toFixed(2), 'moonSign', S[c.moonSign], 'nak', k.getNakshatra(c.moonNakshatra)?.name, 'pada', c.moonPada);
for (const [g,p] of Object.entries<any>(c.planets)) console.log(g, S[p.sign], 'H'+p.house, 'dignity', k.classifyDignity?.(g,p.sign) ?? p.dignity, p.retrograde?'R':'', p.combust?'combust':'');
console.log(JSON.stringify(k.functionalNatureFor(c.lagnaSign)));
for (const g of ['sun','moon','mars','mercury','jupiter','venus','saturn']) console.log(g, k.GRAHAS[g]?.color);
