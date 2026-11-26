import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const bookDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../book');
const normalize = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tokenize = s => normalize(s).match(/[\p{L}\p{N}]+/gu) ?? [];
const stopwords = new Set('a an and are as at be book by can do does for from has have how i if in is it me my of on or says should that the this to was what when where which who why will with would about related tell please'.split(' '));
let cached;
export function bookLibrary() {
  if (cached) return cached;
  const catalog = JSON.parse(fs.readFileSync(path.join(bookDir, 'catalog.json'), 'utf8'));
  const passages = fs.readFileSync(path.join(bookDir, 'passages.jsonl'), 'utf8').trimEnd().split('\n').map(JSON.parse);
  const byId = new Map(passages.map(p => [p.id,p]));
  const haystacks = new Map(passages.map(p => [p.id, normalize(`${p.title} ${p.chapterTitle} ${p.topics.join(' ')} ${p.text}`)]));
  cached = { catalog, passages, byId, haystacks };
  return cached;
}
export function getBookCatalog() { return bookLibrary().catalog; }
export function getPassage(id) { return bookLibrary().byId.get(id) ?? null; }
export function getChapter(chapter) {
  const lib = bookLibrary();
  const section = lib.catalog.chapters.find(c => c.chapter === chapter);
  if (!section) return null;
  return { ...section, passages:section.passageIds.map(id=>lib.byId.get(id)), text:section.passageIds.map(id=>lib.byId.get(id).text).join('') };
}
export function searchBook({ query='', topic, chapter, includeText=true }={}) {
  const lib = bookLibrary();
  const terms = [...new Set(tokenize(query).filter(t=>!stopwords.has(t)))];
  const topicCandidates = lib.catalog.topics.filter(t=>!t.id.startsWith('source-order/'));
  const inferred = topicCandidates.filter(t => {
    const phrases=[t.id.replaceAll('/',' ').replaceAll('-',' '), ...(t.aliases ?? [])];
    return phrases.some(phrase=> {
      const tokens=tokenize(phrase).filter(token=>!stopwords.has(token));
      return tokens.length && tokens.every(token=>terms.includes(token));
    });
  }).map(t=>t.id);
  const matches = [];
  for (const p of lib.passages) {
    if (chapter !== undefined && p.chapter !== chapter) continue;
    if (topic && !p.topics.some(t=>t===topic||t.startsWith(topic+'/'))) continue;
    const haystack=lib.haystacks.get(p.id);
    const hits=terms.filter(t=>haystack.includes(t)).length;
    const topicHit=inferred.some(t=>p.topics.some(pt=>pt===t||pt.startsWith(t+'/')));
    if (terms.length && !hits && !topicHit) continue;
    const titleHits=terms.filter(t=>normalize(p.title).includes(t)).length;
    const score=hits + (hits===terms.length&&terms.length?terms.length*4:0) + titleHits*3 + (topicHit?5:0);
    const {text,...metadata}=p;
    matches.push(includeText?{...metadata,score,text}:{...metadata,score});
  }
  matches.sort((a,b)=>b.score-a.score||a.source.startLine-b.source.startLine);
  return {query,topic:topic??null,chapter:chapter??null,inferredTopics:inferred,total:matches.length,returned:matches.length,truncated:false,sourceSha256:lib.catalog.source.sha256,results:matches};
}

/** All source material for chapters relevant to a legacy route; no subjective exclusions. */
export function sourceForChapters(chapters) {
  const lib=bookLibrary();
  const wanted=new Set(chapters);
  return lib.passages.filter(p=>p.chapter!==null&&wanted.has(p.chapter));
}
