import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {getBookCatalog,getChapter,searchBook,getPassage} from '../index.js';
test('unfiltered retrieval includes every original byte, with no result cap',()=>{
  const result=searchBook();
  assert.equal(result.total,getBookCatalog().passageCount);
  assert.equal(result.returned,result.total);
  assert.equal(result.truncated,false);
  const exact=result.results.sort((a,b)=>a.source.byteStart-b.source.byteStart).map(p=>p.text).join('');
  assert.equal(exact,fs.readFileSync(new URL('../../../brihat.md',import.meta.url),'utf8'));
});
test('children spans adoption, timing, counts, Sanskrit, notes, and multiple chapters',()=>{
  const children=searchBook({topic:'children'});
  const texts=children.results.map(p=>p.text).join('\n');
  assert.match(texts,/adopt/i);assert.match(texts,/NUMBER OF CHILDREN/);assert.match(texts,/32nd\/33rd/);
  assert.match(texts,/Suta/);assert.match(texts,/[\u0900-\u097f]/);
  for(const chapter of [16,30,70,83,95,96]) assert.ok(children.results.some(p=>p.chapter===chapter),`children must cross-reference chapter ${chapter}`);
});
test('chapters previously excluded remain fully retrievable',()=>{
  for(const number of [9,43,44,61,62,63,65,80,81,82,83,84,95,96,97]) {
    const chapter=getChapter(number);assert.ok(chapter?.text);assert.ok(chapter.passages.every(p=>getPassage(p.id)?.text===p.text));
  }
});
test('metadata lookup is deliberate and never changes the full result count',()=>{
  const full=searchBook({query:'children adoption'});
  const meta=searchBook({query:'children adoption',includeText:false});
  assert.equal(full.total,meta.total);assert.ok(meta.results.every(p=>p.text===undefined));
  assert.ok(full.results.some(p=>/adopt/i.test(p.text)));
});
