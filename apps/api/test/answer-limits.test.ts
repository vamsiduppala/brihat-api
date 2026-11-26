import { describe, it, expect, vi, beforeEach } from 'vitest';
import { search } from '@aura/knowledge';
import { visibleLevels } from '@aura/engine';
vi.mock('../src/mentor/policy.js', async importOriginal => ({
  ...await importOriginal<typeof import('../src/mentor/policy.js')>(), modelFor: () => 'test-model',
}));
vi.mock('../src/mentor/gemini.js', async importOriginal => ({
  ...await importOriginal<typeof import('../src/mentor/gemini.js')>(), generate: vi.fn(),
}));
import { generate } from '../src/mentor/gemini.js';
import { runMentorTurn } from '../src/mentor/chat.js';
import { runTool, chartFor, birthInstantUTC } from '../src/mentor/tools.js';
import { tierUnderBudget } from '../src/mentor/policy.js';

const birth = { date:'1990-05-15',time:'06:30',unknownTime:false,place:'Hyderabad',
  lat:17.385,lng:78.4867,tzOffsetMinutes:330 };
const now = new Date('2026-08-26T09:00:00Z');
const ctx = { chart:chartFor(birth), birth:birthInstantUTC(birth), plans:[], now };
beforeEach(()=>vi.mocked(generate).mockReset());

describe('answers retain complete tool evidence',()=>{
  it('does not block or downgrade a tier after arbitrary token usage',()=>{
    expect(tierUnderBudget('premium',1e12,{soft:1,hard:2})).toEqual({tier:'premium',degraded:false,blocked:false});
  });
  it('runs beyond six model tool calls and keeps the resulting answer',async()=>{
    let step=0;
    vi.mocked(generate).mockImplementation(async()=>{
      step++;
      const functionCalls=step<=8?[{name:'get_user_plans',args:{}}]:[];
      return {text:step<=8?'':'The book discusses illness and longevity as historical claims.',
        content:{role:'model',parts:functionCalls.map(functionCall=>({functionCall}))},
        functionCalls,finishReason:'STOP',usage:{input:1,output:1,total:2}};
    });
    const reply=await runMentorTurn({birth,plans:[],messages:[{role:'user',text:'Explain my current conditions'}],now});
    expect(step).toBe(9);
    expect(reply.toolsUsed).toHaveLength(8);
    expect(reply.reply).toContain('illness and longevity');
    expect(reply.complete).toBe(true);
  });
  it('reports provider truncation instead of claiming a complete answer',async()=>{
    vi.mocked(generate).mockResolvedValue({text:'A partial explanation',content:{role:'model',parts:[]},
      functionCalls:[],finishReason:'MAX_TOKENS',usage:{input:1,output:1,total:2}});
    const reply=await runMentorTurn({birth,plans:[],messages:[{role:'user',text:'Explain my current conditions'}],now});
    expect(reply.complete).toBe(false);
    expect(reply.finishReason).toBe('MAX_TOKENS');
  });
  it('returns more than sixty periods and all five depths',()=>{
    expect(visibleLevels()).toEqual([1,2,3,4,5]);
    const out=runTool('get_period_range',{level:3,from:'2020-01-01',to:'2040-01-01'},ctx);
    expect(out.ok).toBe(true);
    const data=(out as {ok:true;data:any}).data;
    expect(data.count).toBeGreaterThan(60);
    expect(data.periods).toHaveLength(data.count);
    expect(data.truncated).toBeUndefined();
    const stack=runTool('get_dasha_stack',{},ctx) as {ok:true;data:any};
    expect(stack.data.offices).toHaveLength(5);
    expect(stack.data.offices[4].visibility).toBe('uncertain');
  });
  it('returns all knowledge and book results without top-eight selection',()=>{
    const query='a';
    const out=runTool('search_knowledge_base',{query},ctx) as {ok:true;data:any};
    expect(search(query).length).toBeGreaterThan(8);
    expect(out.data.hits).toHaveLength(search(query).length);
    const book=runTool('search_book',{chapter:83},ctx) as {ok:true;data:any};
    expect(book.data.returned).toBe(book.data.total);
    expect(book.data.results.every((p:any)=>typeof p.text==='string')).toBe(true);
  });
});
