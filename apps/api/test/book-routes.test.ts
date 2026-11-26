import {describe,it,expect,beforeAll,afterAll} from 'vitest';
import {readFileSync} from 'node:fs';
import {getBookCatalog,getChapter} from '@aura/book';
process.env.AURA_DB_PATH=':memory:';
process.env.AURA_NO_LISTEN='1';
const {buildServer}=await import('../src/server.js');
const app=buildServer();
beforeAll(async()=>{await app.ready();});
afterAll(async()=>{await app.close();});

describe('complete book HTTP access',()=>{
  it('returns every byte through HTTP without a count or subject cap',async()=>{
    const response=await app.inject({method:'GET',url:'/book/search'});
    expect(response.statusCode).toBe(200);
    const body=response.json();
    expect(body.total).toBe(getBookCatalog().passageCount);
    expect(body.returned).toBe(body.total);
    expect(body.truncated).toBe(false);
    const text=body.results.sort((a:any,b:any)=>a.source.byteStart-b.source.byteStart).map((p:any)=>p.text).join('');
    expect(text).toBe(readFileSync(new URL('../../../brihat.md',import.meta.url),'utf8'));
  });
  it('retrieves adoption and all cross-chapter children passages',async()=>{
    const response=await app.inject({method:'GET',url:'/book/search?topic=children/adoption_and_upbringing'});
    expect(response.statusCode).toBe(200);
    const body=response.json();
    expect(body.results.some((p:any)=>p.chapter===16&&/adopt/i.test(p.text))).toBe(true);
    expect(body.results.some((p:any)=>p.chapter===30&&/adopt/i.test(p.text))).toBe(true);
  });
  it('answers a source question without birth details or a model',async()=>{
    const response=await app.inject({method:'POST',url:'/book/answer',payload:{question:'What does the book say about adopted children?',topic:'children/adoption_and_upbringing'}});
    expect(response.statusCode).toBe(200);
    expect(response.json().mode).toBe('verbatim-source');
    expect(response.json().results.some((p:any)=>/adopt/i.test(p.text))).toBe(true);
  });
  it('serves full source through every existing answer entry point without birth or a key',async()=>{
    const question='Quote chapter 83 from brihat';
    const expected=getChapter(83)!.text;
    const ai=await app.inject({method:'POST',url:'/ai/answer',payload:{question}});
    expect(ai.statusCode).toBe(200);
    expect(ai.json().sections.map((s:any)=>s.body.join('')).join('')).toBe(expected);
    const mentor=await app.inject({method:'POST',url:'/mentor/chat',payload:{messages:[{role:'user',text:question}]}});
    expect(mentor.statusCode).toBe(200);
    expect(mentor.json().sources.results.map((p:any)=>p.text).join('')).toBe(expected);
    const start=await app.inject({method:'POST',url:'/chat/start',payload:{question}});
    expect(start.statusCode).toBe(200);
    const id=start.json().messageId;
    const status=(await app.inject({method:'GET',url:`/chat/status/${id}`})).json();
    expect(JSON.parse(status.result).sections.map((s:any)=>s.body.join('')).join('')).toBe(expected);
    await app.inject({method:'POST',url:`/chat/ack/${id}`});
  });
  it('makes previously refused chapters available on the existing route',async()=>{
    const response=await app.inject({method:'GET',url:'/bphs/83/refused'});
    const body=response.json();
    expect(body.status).toBe('source-available');
    expect(body.sourcePassages.map((p:any)=>p.text).join('')).toBe(getChapter(83)!.text);
    expect(body.sourceAccess.completeTextIncluded).toBe(true);
  });
  it('includes all13 remedial chapters in original wording',async()=>{
    const body=(await app.inject({method:'GET',url:'/bphs/84/remedial-block'})).json();
    expect([...new Set(body.sourcePassages.map((p:any)=>p.chapter))]).toEqual(Array.from({length:13},(_,i)=>84+i));
    expect(body.status).toBe('source-available');
  });
  it('returns all source ages and validates invalid retrieval requests',async()=>{
    const body=(await app.inject({method:'GET',url:'/bphs/marriage-timing'})).json();
    expect(body.shown).toBe(body.totalVerses);
    expect(body.timings.some((t:any)=>t.ages.some((a:number)=>a<18))).toBe(true);
    for(const url of ['/book/passages/not-real','/book/search?topic=not-real','/book/chapters/98']) expect((await app.inject({method:'GET',url})).statusCode).toBe(404);
    expect((await app.inject({method:'GET',url:'/book/search?chapter=1.5'})).statusCode).toBe(400);
  });
});
