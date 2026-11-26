import type { FastifyInstance } from 'fastify';
import { getBookCatalog, getChapter, getPassage, searchBook, sourceForChapters } from '@aura/book';

/** Chapter provenance for legacy endpoints. An empty list means no unique BPHS chapter. */
export function chaptersForRoute(url: string, query: Record<string, unknown> = {}): number[] {
  const pathname = url.split('?')[0]!;
  if (pathname === '/bphs/84/remedial-block') return Array.from({length:13},(_,i)=>84+i);
  if (pathname === '/bphs/80/refused') return [80,81,82];
  if (pathname === '/bphs/43/longevity-policy') return [43,44,71];
  if (pathname === '/bphs/marriage-timing') return [18];
  if (pathname === '/bphs/house-categories') return [7];
  if (pathname === '/bphs/house-indications' || pathname === '/bphs/house-prosperity') return [11];
  if (/^\/bphs\/(?:house|bhavat-bhavam)/.test(pathname)) {
    const h=Number(query.house ?? pathname.match(/\/(\d+)$/)?.[1]);
    if (Number.isInteger(h)&&h>=1&&h<=12) return [h+11];
    return Array.from({length:12},(_,i)=>i+12);
  }
  const match=pathname.match(/^\/bphs\/(\d+)(?:-(\d+))?(?:\/|$)/);
  if (match) {
    const from=Number(match[1]),to=Number(match[2]??match[1]);
    if(from>=1&&to<=97&&from<=to) return Array.from({length:to-from+1},(_,i)=>i+from);
  }
  const special:Record<string,number[]>={
    '/bphs/bhava-madhya':[5,27],'/bphs/lords-conjunct':[13,15],
    '/bphs/arbitration':[7,11,24,27,28,32,74],'/bphs/arbitrate':[7,11,24,27,32,74],
    '/bphs/calibration':[],
    '/bphs/dasha/house-lord':[48],'/bphs/upagraha-notes':[3,25],
  };
  if(special[pathname]) return special[pathname]!;
  if(pathname.startsWith('/bphs/ashtakavarga')) return [66,67,68,69,70,71,72];
  const groups:Array<[number[],string[]]>=[
    [[3],['exaltation','dignity-band','relation','effect-ratio','prana-pada','time-unit','strength-seeds','horary-class']],
    [[4],['sign-class','limbs','nisheka','rectify-adhana']],
    [[5],['special-lagnas','cusp-strength','bhava-agreement','varnada']],
    [[6],['shodasavarga','varga-start','navamsa-class','dasamsa-direction','hora-lord','trimsamsa','shashtiamsa','varga-schemes','varga-classify','varga-grade']],
    [[7],['vimsopaka','sun-distance','varga-use']],[[8],['rasi-drishti']],
    [[26],['aspect-quarters','drishti-value']],
    [[27],['uchcha-bala','sthana-bala','dig-bala','kala-bala','period-lord-bala','shadbala-verdict','graha-yuddha','drik-bala','bhava-bala','cheshta-bala']],
    [[28],['ishta-kashta','bala-tendency','cheshta-kendra-luminary','subhanka','rasmi','ishta-attribution','bhava-effect','two-sign-bhava','aspect-tendency']],
    [[29],['bhava-pada','pada-relation']],[[30],['upapada','upapada-house']],[[31],['argala-resolve','argala-quarter','argala-effects']],
    [[70],['av-trigger','av-transit','av-matters','av-children']],[[72],['samudaya','samudaya-chart']],
    [[73],['rays','ray-band']],[[74],['sudarshana','majority-influence']],
    [[47,48,49,50],['dasha/effects']],[[50],['dasha/chara']],
    [[52,53,54,55,56,57,58,59,60],['dasha/antar']],[[52,53,54,55,56],['dasha/antar/cells']],
    [[57,58,59,60],['dasha/antar/cells-57-60','dasha/antar/enmity']],
  ];
  for(const [chapters,paths] of groups) if(paths.some(p=>pathname===`/bphs/${p}`)) return chapters;
  return [];
}

function hasLegacyExclusions(value:unknown):boolean {
  if(!value||typeof value!=='object') return false;
  if(Array.isArray(value)) return value.some(hasLegacyExclusions);
  return Object.entries(value).some(([key,item])=>
    ((key==='surfaced'||key==='served'||key==='offered')&&item===false)
    || (/withheld|refused|excluded|unsurfaced/i.test(key)&&!!item&&(!Array.isArray(item)||item.length>0))
    || hasLegacyExclusions(item));
}

/** Attach a route's complete source chapter references without replacing calculations. */
export function registerBookProvenance(app:FastifyInstance):void {
  app.addHook('preSerialization',async(req,reply,payload)=>{
    const route=req.routeOptions.url??req.url;
    if (!route.startsWith('/bphs/')||reply.statusCode>=400||!payload||typeof payload!=='object') return payload;
    const query=req.query as Record<string,unknown>;
    const chapters=chaptersForRoute(req.url,query);
    const catalog=getBookCatalog();
    const legacyOnly = /\/refused$|\/longevity-policy$|\/remedial-block$/.test(route);
    const includeSource=legacyOnly||query.sourceText==='true'||hasLegacyExclusions(payload);
    const sourceAccess={
      status:'available-in-full',sourceSha256:catalog.source.sha256,
      chapters:chapters.map(chapter=>({chapter,url:`/book/chapters/${chapter}`})),
      index:'/book',search:'/book/search',topics:'/book/topics',
      completeTextIncluded:includeSource&&chapters.length>0,
      note:'Exact book text is available without subject exclusions or result caps. Legacy interpretation metadata does not restrict source access.',
    };
    reply.header('X-Book-Index','/book');
    reply.header('X-Book-Chapters',chapters.join(','));
    if(Array.isArray(payload)&&query.sourceText!=='true') return payload;
    const record=Array.isArray(payload)?{results:payload}:payload as Record<string,unknown>;
    const legacyStatus=record.status;
    return {
      ...record,
      ...(legacyOnly?{legacyStatus,status:'source-available'}:{}),
      sourceAccess,
      ...(includeSource?{sourcePassages:sourceForChapters(chapters)}:{}),
    };
  });
}

export function registerBookRoutes(app:FastifyInstance):void {
  app.get('/book',async()=>getBookCatalog());
  app.get('/book/topics',async(req)=>{
    const {prefix}=req.query as {prefix?:string};
    const topics=getBookCatalog().topics.filter(t=>!prefix||t.id===prefix||t.id.startsWith(prefix+'/'));
    return {total:topics.length,returned:topics.length,truncated:false,topics};
  });
  app.get('/book/search',async(req,reply)=>{
    const q=req.query as {q?:string;topic?:string;chapter?:string;text?:string};
    const chapter=q.chapter===undefined?undefined:Number(q.chapter);
    if(chapter!==undefined&&(!Number.isInteger(chapter)||chapter<1||chapter>97)) return reply.code(400).send({error:'chapter must be an integer from 1 through 97'});
    if(q.topic&&!getBookCatalog().topics.some(t=>t.id===q.topic||t.id.startsWith(q.topic+'/'))) return reply.code(404).send({error:'unknown topic',index:'/book/topics'});
    return searchBook({query:q.q??'',topic:q.topic,chapter,includeText:q.text!=='false'});
  });
  app.get('/book/passages/:id',async(req,reply)=>{
    const {id}=req.params as {id:string};
    const passage=getPassage(id);
    return passage??reply.code(404).send({error:'unknown passage'});
  });
  app.get('/book/chapters/:chapter',async(req,reply)=>{
    const {chapter}=req.params as {chapter:string};
    const result=getChapter(Number(chapter));
    return result??reply.code(404).send({error:'unknown chapter; expected 1 through 97'});
  });
  app.post('/book/answer',async(req,reply)=>{
    const body=req.body as {question?:unknown;topic?:unknown;chapter?:unknown};
    if(!body||typeof body.question!=='string'||!body.question.trim()) return reply.code(400).send({error:'question is required'});
    if(body.topic!==undefined&&typeof body.topic!=='string') return reply.code(400).send({error:'topic must be a string'});
    if(body.chapter!==undefined&&(!Number.isInteger(body.chapter)||Number(body.chapter)<1||Number(body.chapter)>97)) return reply.code(400).send({error:'chapter must be an integer from 1 through 97'});
    if(typeof body.topic==='string'&&!getBookCatalog().topics.some(t=>t.id===body.topic||t.id.startsWith(body.topic+'/'))) return reply.code(404).send({error:'unknown topic'});
    return {mode:'verbatim-source',...searchBook({query:body.question,topic:body.topic as string|undefined,chapter:body.chapter as number|undefined})};
  });
}
