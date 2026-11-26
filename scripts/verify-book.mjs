import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const book=path.join(root,'book');
const original=fs.readFileSync(path.join(root,'brihat.md'));
const catalog=JSON.parse(fs.readFileSync(path.join(book,'catalog.json'),'utf8'));
const entries=fs.readFileSync(path.join(book,'passages.jsonl'),'utf8').trimEnd().split('\n').map(JSON.parse);
const digest=x=>crypto.createHash('sha256').update(x).digest('hex');
assert.equal(digest(original),catalog.source.sha256);
assert.equal(original.length,catalog.source.bytes);
assert.equal((original.toString('utf8').match(/[^\n]*\n|[^\n]+$/g)??[]).length,catalog.source.lines);
assert.ok(Buffer.concat(entries.map(e=>Buffer.from(e.text))).equals(original),'Passages must reconstruct every original byte in order');
assert.ok(Buffer.concat(catalog.chapters.map(c=>fs.readFileSync(path.join(book,c.file)))).equals(original),'Chapters must reconstruct every original byte');
assert.equal(entries.length,catalog.passageCount);
assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
assert.deepEqual(catalog.chapters.filter(c=>c.chapter).map(c=>c.chapter),Array.from({length:97},(_,i)=>i+1));
const byId=new Map(entries.map(e=>[e.id,e]));
let byte=0,line=1;
for(let i=0;i<entries.length;i++) {
  const e=entries[i];
  assert.equal(e.source.byteStart,byte);
  assert.equal(e.source.startLine,line);
  assert.equal((e.text.match(/[^\n]*\n|[^\n]+$/g)??[]).length,e.source.endLine-e.source.startLine+1);
  assert.equal(e.source.byteEnd-byte,Buffer.byteLength(e.text));
  assert.equal(digest(e.text),e.source.sha256);
  assert.equal(fs.readFileSync(path.join(book,e.passageFile),'utf8'),e.text);
  assert.ok(original.subarray(byte,e.source.byteEnd).equals(Buffer.from(e.text)));
  assert.ok(e.topics.length>1,`Passage ${e.id} must have a subject path as well as source order`);
  assert.equal(e.previous,entries[i-1]?.id??null);
  assert.equal(e.next,entries[i+1]?.id??null);
  byte=e.source.byteEnd;line=e.source.endLine+1;
}
assert.equal(byte,original.length);
assert.equal(line-1,catalog.source.lines);
for(const t of catalog.topics) {
  assert.ok(fs.existsSync(path.join(book,t.file)));
  const content=fs.readFileSync(path.join(book,t.file),'utf8');
  for(const id of t.passageIds) {
    assert.ok(byId.has(id));
    assert.ok(byId.get(id).topics.includes(t.id));
    assert.ok(content.includes(byId.get(id).text),`Topic ${t.id} must contain complete verbatim passage ${id}`);
  }
}
for(const e of entries) for(const t of e.topics) assert.ok(catalog.topics.find(x=>x.id===t)?.passageIds.includes(e.id));
const report={status:'passed',sourceSha256:digest(original),sourceBytes:original.length,sourceLines:catalog.source.lines,chapters:97,passages:entries.length,topics:catalog.topics.length,uncoveredBytes:0,uncoveredLines:0,duplicateCanonicalPassages:0,checks:['byte-for-byte reconstruction from passages and chapters','contiguous line and byte ranges','all 97 chapters','unique passage IDs','exact individual passage files','every passage classified','every topic contains its full original passages','bidirectional topic membership','previous/next context links']};
fs.writeFileSync(path.join(book,'coverage.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
