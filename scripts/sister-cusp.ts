import * as K from '../packages/knowledge/src/index.js';
import { computeChart, AstronomiaEphemeris } from '../packages/engine/src/index.js';
const S=['Ari','Tau','Gem','Can','Leo','Vir','Lib','Sco','Sag','Cap','Aqu','Pis'];
for (const t of ['21:45','21:48','21:50','21:51','21:52','21:53','21:54','21:55']) { const c:any=computeChart({date:'1999-04-24',time:t,unknownTime:false,place:'V',lat:17.6868,lng:83.2185,tzOffsetMinutes:330} as any,new AstronomiaEphemeris()); console.log(t,S[c.lagnaSign],(c.lagnaLong%30).toFixed(2)); }
const k:any=K; console.log('Sag', JSON.stringify(k.functionalNatureFor(8)));
for (const g of ['sun','moon','mars','mercury','jupiter','venus','saturn']) { const x=k.GRAHAS[g]; console.log(g, x?.color ?? x?.colour, Object.keys(x??{}).join('|')); }
