import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { classify, aliases } from './book-taxonomy.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'book');
const bytes = fs.readFileSync(path.join(root, 'brihat.md'));
const source = bytes.toString('utf8');
if (!Buffer.from(source, 'utf8').equals(bytes)) throw Error('Source must round-trip as UTF-8');
const lines = source.match(/[^\n]*\n|[^\n]+$/g) ?? [];
const offsets = [0];
for (const line of lines) offsets.push(offsets.at(-1) + Buffer.byteLength(line));
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const slug = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const clean = value => value.replace(/<[^>]+>/g, ' ').replace(/[#*`]/g, '').replace(/\s+/g, ' ').trim();
const slice = (a, b) => lines.slice(a, b).join('');
const boundaries = [{ start: 0, chapter: null, title: 'Volume I — title, contents and prefaces', key: 'volume-1-front-matter' }];
for (let i = 0; i < lines.length; i++) {
  const match = lines[i].match(/^#{1,6}\s+Chapter\s+(\d+)[.:]?\s+(.+)/i);
  if (match) {
    let start = i;
    if (i >= 2 && /^#.*[\u0900-\u097f]/.test(lines[i - 2]) && !lines[i - 1].trim()) start = i - 2;
    boundaries.push({ start, chapter: Number(match[1]), title: clean(match[2]), key: `chapter-${match[1].padStart(3, '0')}` });
  } else if (/^#\s+ERRATA\s*$/i.test(lines[i])) {
    boundaries.push({ start: i, chapter: null, title: 'Volume I — errata', key: 'volume-1-errata' });
  } else if (i > 100 && /^# Brihat Parāśara Horā Shastra/.test(lines[i])) {
    boundaries.push({ start: i, chapter: null, title: 'Volume II — title, contents and preface', key: 'volume-2-front-matter' });
  }
}
if (boundaries.filter(b => b.chapter).map(b => b.chapter).join(',') !== Array.from({length:97}, (_,i)=>i+1).join(',')) throw Error('Expected all 97 chapters exactly once');
fs.mkdirSync(path.join(out, 'chapters'), { recursive: true });
fs.mkdirSync(path.join(out, 'topics'), { recursive: true });
fs.mkdirSync(path.join(out, 'passages'), { recursive: true });
const entries = [];
const chapters = [];
const topics = new Map();
const verse = text => /^(?:#{1,6}\s*)?(?:\*{1,2})?\d+(?:[–\-.,½]\d*)*(?:[.:)]|\s+)(?=\s*[A-Za-z])/.test(text.trim());
const wrapper = text => !text.trim() || /^(?:<page_number>|Page\s+(?:\d|<page_number>)|\d+\s*$)/i.test(text.trim());

for (let index = 0; index < boundaries.length; index++) {
  const section = boundaries[index];
  const end = boundaries[index + 1]?.start ?? lines.length;
  const chapterText = slice(section.start, end);
  const runningTitle = text => slug(clean(text)) === slug(section.title);
  // Some converted pages put the running English title and Sanskrit into the
  // same paragraph. Remove only those known wrappers when detecting a verse.
  const sanskrit = text => {
    const content = text.split('\n').filter(line => !wrapper(line) && !runningTitle(line)).join('\n');
    return /[\u0900-\u097f]/.test(content) && !/[A-Za-z]{3}/.test(content.replace(/<[^>]*>/g,''));
  };
  const chapterFile = `chapters/${section.key}.md`;
  fs.writeFileSync(path.join(out, chapterFile), chapterText);
  // Blank-line paragraphs, with complete HTML tables as indivisible blocks.
  const blocks = [];
  let cursor = section.start;
  while (cursor < end) {
    const start = cursor;
    if (/<table\b/i.test(lines[cursor])) {
      let depth = 0;
      do {
        depth += (lines[cursor].match(/<table\b/gi) ?? []).length;
        depth -= (lines[cursor].match(/<\/table>/gi) ?? []).length;
        cursor++;
      } while (cursor < end && depth > 0);
    } else {
      while (cursor < end && lines[cursor].trim() && !/<table\b/i.test(lines[cursor])) cursor++;
      if (cursor === start) cursor++;
    }
    while (cursor < end && !lines[cursor].trim()) cursor++;
    blocks.push({ start, end: cursor, text: slice(start, cursor) });
  }
  const starts = new Set([section.start]);
  const verseStarts = new Set();
  const headingStarts = new Map();
  for (let b = 0; b < blocks.length; b++) {
    const block = blocks[b];
    if (verse(block.text)) {
      let prev = b - 1;
      let start = block.start;
      let anchored = false;
      // A number alone is not a verse: Notes contain numbered lists, formulas,
      // table-conversion notes and addresses. Only start a translated verse when
      // its preceding Sanskrit supplies an anchor. Keep all its notes together.
      while (prev >= 0 && (sanskrit(blocks[prev].text) || wrapper(blocks[prev].text) || runningTitle(blocks[prev].text))) {
        anchored ||= sanskrit(blocks[prev].text);
        start = blocks[prev].start;
        prev--;
      }
      if (anchored) {
        starts.add(start);
        verseStarts.add(start);
      }
    }
    // Real subheadings and tables also supply a precise navigation point. Page-running
    // headings are kept in the current passage, never used as artificial chapters.
    const heading = block.text.match(/^#{1,6}\s+([^\n]+)/)?.[1];
    if (heading && /[a-zA-Z]/.test(heading) && !/^Chapter\s/i.test(heading)
        && !runningTitle(heading) && !verse(block.text)) {
      starts.add(block.start);
      headingStarts.set(block.start, clean(heading));
    }
    if (/^\s*<table\b/i.test(block.text)) starts.add(block.start);
  }
  const points = [...starts].sort((a,b)=>a-b);
  const chapterIds = [];
  let lastHeading = section.title;
  let activeVerse = null;
  let activeHeading = null;
  let previousEntry = null;
  for (let p = 0; p < points.length; p++) {
    const start = points[p];
    const finish = points[p + 1] ?? end;
    const text = slice(start, finish);
    if (!text) continue;
    const headings = [...text.matchAll(/^#{1,6}\s+([^\n]+)/gm)].map(m=>clean(m[1])).filter(h=>/[A-Za-z]/.test(h) && !runningTitle(h) && !/^Chapter\s/i.test(h));
    const firstEnglish = text.split('\n').map(clean).find(l=>/^[0-9].*[A-Za-z]/.test(l));
    const firstProse = text.split('\n').map(clean).find(l=>/[A-Za-z]{3}/.test(l) && !/^Page\s+\d/i.test(l));
    if (headings.length) lastHeading = headings.at(-1);
    const title = (firstEnglish ?? headings[0] ?? (/<table\b/i.test(text) ? `${lastHeading} — complete table` : firstProse) ?? lastHeading).slice(0, 180);
    const id = `${section.key}-p${String(p + 1).padStart(4, '0')}`;
    const isVerse = verseStarts.has(start);
    const isTable = /^\s*<table\b/i.test(text);
    const heading = headingStarts.get(start);
    if (heading && !/\b(?:table|speculum)\b/i.test(heading)) {
      activeVerse = null;
      activeHeading = null;
    }
    if (isVerse && activeHeading && /\b(?:table|speculum)\b/i.test(activeHeading.heading)) activeHeading = null;
    const context = [...new Set([
      ...(!isVerse && activeVerse ? [activeVerse.id] : []),
      ...(activeHeading ? [activeHeading.id] : []),
      ...(isTable && previousEntry && !previousEntry.contains.table ? [previousEntry.id] : []),
    ])];
    // A numerical table may contain no subject words. Its introductory verse or
    // heading supplies that subject, while references preserve the exact context.
    const inheritedTopics = isTable ? [activeVerse, activeHeading, previousEntry?.contains.table ? null : previousEntry]
      .filter(Boolean).flatMap(e=>e.topics.filter(t=>!t.startsWith('source-order/'))) : [];
    const topicPaths = [...new Set([`source-order/${section.key}`, ...classify(text, section.chapter, lastHeading), ...inheritedTopics])].sort();
    const entry = {
      id, chapter: section.chapter, chapterTitle: section.title, title,
      source: { file: 'brihat.md', startLine: start + 1, endLine: finish, byteStart: offsets[start], byteEnd: offsets[finish], sha256: hash(text) },
      chapterFile, passageFile: `passages/${id}.md`, topics: topicPaths,
      contains: { sanskrit: /[\u0900-\u097f]/.test(text), table: /<table\b/i.test(text), commentary: /\bNotes?:/i.test(text) },
      heading: lastHeading, context, previous: null, next: null, text,
    };
    fs.writeFileSync(path.join(out, entry.passageFile), text);
    for (const topic of topicPaths) {
      if (!topics.has(topic)) topics.set(topic, []);
      topics.get(topic).push(id);
    }
    entries.push(entry);
    chapterIds.push(id);
    if (isVerse) activeVerse = entry;
    if (heading) activeHeading = entry;
    previousEntry = entry;
  }
  chapters.push({ ...section, startLine: section.start + 1, endLine: end, file: chapterFile, passageIds: chapterIds });
}
for (let i=0;i<entries.length;i++) {
  entries[i].previous = entries[i-1]?.id ?? null;
  entries[i].next = entries[i+1]?.id ?? null;
}
const byId = new Map(entries.map(e=>[e.id,e]));
const topicList = [...topics].sort(([a],[b])=>a.localeCompare(b)).map(([id, passageIds])=>({id, passageIds, file:`topics/${id}.md`, aliases:aliases[id] ?? []}));
for (const topic of topicList) {
  if (topic.id.startsWith('source-order/')) continue;
  const target = path.join(out, topic.file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  let md = `# ${topic.id.split('/').join(' → ')}\n\nVerbatim source passages. Topic labels are navigation metadata. Conditions, qualifications, tables and original wording are retained.\n\n`;
  md += topic.passageIds.map(id=>{const e=byId.get(id);return `- [${e.id}: ${e.title.replace(/[\[\]]/g,'') }](#${e.id}) — chapter ${e.chapter ?? 'front matter'}, lines ${e.source.startLine}–${e.source.endLine}`;}).join('\n')+'\n\n';
  for (const id of topic.passageIds) {
    const entry = byId.get(id);
    const rel = path.relative(path.dirname(target), path.join(out,entry.passageFile)).split(path.sep).join('/');
    const contextLinks = entry.context.map(contextId=>{
      const contextEntry=byId.get(contextId);
      const contextRel=path.relative(path.dirname(target),path.join(out,contextEntry.passageFile)).split(path.sep).join('/');
      return `[${contextId}](${contextRel})`;
    });
    md += `<a id="${id}"></a>\n\n## ${entry.title}\n\nSource: [${id}](${rel}), brihat.md lines ${entry.source.startLine}–${entry.source.endLine}.\n\n${contextLinks.length ? `Read with source context: ${contextLinks.join(', ')}.\n\n` : ''}${entry.text}\n\n`;
  }
  fs.writeFileSync(target, md);
}
// source-order paths refer to the verbatim chapter files, not duplicate topic documents.
for (const topic of topicList.filter(t=>t.id.startsWith('source-order/'))) topic.file = chapters.find(c=>topic.id===`source-order/${c.key}`).file;
const manifest = { schemaVersion:1, source:{file:'brihat.md',bytes:bytes.length,lines:lines.length,sha256:hash(bytes)}, chapterCount:97, sectionCount:chapters.length, passageCount:entries.length, topicCount:topicList.length, classification:'Additive chapter, subject, and keyword navigation. Exact source is authoritative; tags are not an executable interpretation.', chapters, topics:topicList };
fs.writeFileSync(path.join(out,'catalog.json'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(out,'passages.jsonl'), entries.map(e=>JSON.stringify(e)).join('\n')+'\n');
fs.writeFileSync(path.join(out,'passage-index.json'),JSON.stringify(entries.map(({text,...entry})=>entry),null,2)+'\n');
let md = '# Brihat — complete source and topic pointers\n\nStart here. Every line of `brihat.md` is preserved in the chapter and passage files, including Sanskrit, commentary, tables, front matter, errata and conversion notes. Topics are overlapping navigation aids; all source text remains unchanged.\n\n';
md += `Source: **${lines.length.toLocaleString()} lines · ${bytes.length.toLocaleString()} bytes · 97 chapters · ${entries.length.toLocaleString()} passages**. SHA-256: \`${hash(bytes)}\`.\n\n`;
md += 'For AI retrieval: choose a topic path below, read its verbatim passages, and follow previous/next IDs in `passage-index.json` when context is needed. Search uses full text as well as aliases; it has no default result cap. A topic prefix includes all descendants. The chapter spine is the completeness fallback when topic wording differs.\n\n';
md += 'Quick access: [Children](topics/children.md) · [Adoption](topics/children/adoption_and_upbringing.md) · [Marriage](topics/marriage_and_relationships.md) · [Wealth](topics/wealth_and_finances.md).\n\n';
md += '## Subject pointers\n\n';
for (const topic of topicList.filter(t=>!t.id.startsWith('source-order/'))) {
  const depth=topic.id.split('/').length-1;
  md += `${'  '.repeat(depth)}- [${topic.id.split('/').at(-1).replace(/[-_]/g,' ')}](${topic.file}) — ${topic.passageIds.length} passages; path: \`${topic.id}\`\n`;
}
md += '\n## Complete book in source order\n\n';
for (const c of chapters) md += `- [${c.chapter ? `Chapter ${c.chapter}. ` : ''}${c.title}](${c.file}) — lines ${c.startLine}–${c.endLine}; ${c.passageIds.length} passages\n`;
md += '\n## Files and commands\n\n- `catalog.json`: nested topic paths, chapter pointers, counts and source hash.\n- `passage-index.json`: lightweight passage metadata and neighboring IDs.\n- `passages.jsonl`: all exact text and metadata; concatenate `text` in order to reproduce the original bytes.\n- `chapters/`: exact chapter text.\n- `passages/`: exact individual passage text.\n- `topics/`: nested topic files containing the original passages.\n- `npm run book:verify`: independent byte, line, chapter, topic, and passage coverage verification.\n- `npm run book:search -- children adoption`: full-text and topic search.\n- `npm run book:search -- --topic children --text`: all passages under children, with original wording.\n\nNo source passages are excluded based on their subject. The index organizes what this edition says, including contradictions and transcription artifacts; it does not invent missing calculations or silently correct the source.\n';
fs.writeFileSync(path.join(out,'INDEX.md'),md);
console.log(JSON.stringify({bytes:bytes.length,lines:lines.length,chapters:97,passages:entries.length,topics:topicList.length,sha256:hash(bytes)},null,2));
