import { computeChart, AstronomiaEphemeris, detectYogas, planetStrength, navamsaSign } from '../packages/engine/src/index.js';

const birth = { date: '1997-04-11', time: '20:55', unknownTime: false, place: 'Visakhapatnam', lat: 17.6868, lng: 83.2185, tzOffsetMinutes: 330 } as any;
const chart: any = computeChart(birth, new AstronomiaEphemeris());
const S = ['Ari','Tau','Gem','Can','Leo','Vir','Lib','Sco','Sag','Cap','Aqu','Pis'];
console.log('Lagna', S[chart.lagnaSign], chart.lagnaLong?.toFixed?.(2));
console.log(JSON.stringify(Object.fromEntries(Object.entries(chart.planets ?? {}).map(([k, p]: any) => [k, { sign: S[p.sign], house: p.house, lon: +p.longitude?.toFixed(2), dig: p.dignity, retro: p.retrograde, nav: S[navamsaSign(p.longitude)] }])), null, 1));
try { console.log('yogas', JSON.stringify(detectYogas(chart).map((y: any) => y.name ?? y.key))); } catch (e) { console.log('yoga err', String(e)); }
console.log('keys', Object.keys(chart));
