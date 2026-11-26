import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const entries = fs.readFileSync(new URL('../../../book/passages.jsonl', import.meta.url), 'utf8')
  .trimEnd().split('\n').map(JSON.parse);
const byId = new Map(entries.map(entry => [entry.id, entry]));

test('numbered notes retain their introductory verse and complete enumerations', () => {
  const stars = entries.find(entry => entry.chapter === 3 && entry.text.includes('Notes: Planets move'));
  assert.match(stars.text, /4-6: Those are called planets/);
  assert.match(stars.text, /1\. Ashwini/);
  assert.match(stars.text, /27\. Revati/);
  assert.match(stars.text, /With such different motions/);
  const divisions = entries.find(entry => entry.chapter === 7 && entry.text.includes('USE OF THE 16 DIVISIONS'));
  assert.match(divisions.text, /1\. Ascendant for the wellbeing/);
  assert.match(divisions.text, /16\. Shashtiamsa for all general indications/);
  assert.match(divisions.text, /Another clarification is about the lord of Shodashamsa/);
});

test('HTML tables are indivisible and retain links to source context', () => {
  for (const entry of entries) {
    let depth = 0;
    for (const tag of entry.text.matchAll(/<\/?table\b[^>]*>/gi)) {
      depth += /^<\//.test(tag[0]) ? -1 : 1;
      assert.ok(depth >= 0, `${entry.id} begins inside a table`);
    }
    assert.equal(depth, 0, `${entry.id} ends inside a table`);
  }
  const hora = entries.find(entry => entry.chapter === 6 && entry.text.includes('<th>Horā lord (0-15°)</th>'));
  assert.ok(hora.context.some(id => byId.get(id).text.includes('5-6. RĀŚHI AND HORĀ')));
  assert.ok(hora.context.some(id => byId.get(id).text.includes('Notes: The names of planets')));
});

test('source context links resolve earlier in the same source section without cycles', () => {
  for (const entry of entries) for (const id of entry.context) {
    const context = byId.get(id);
    assert.ok(context, `${entry.id} links to missing context ${id}`);
    assert.equal(context.chapterFile, entry.chapterFile);
    assert.ok(context.source.byteEnd <= entry.source.byteStart);
  }
});

test('volume transition retains errata and second volume front matter outside chapter 45', () => {
  const errata = entries.filter(entry => entry.id.startsWith('volume-1-errata'));
  const secondVolume = entries.filter(entry => entry.id.startsWith('volume-2-front-matter'));
  assert.ok(errata.length > 0 && secondVolume.length > 0);
  assert.ok([...errata, ...secondVolume].every(entry => entry.chapter === null));
  assert.ok(secondVolume.some(entry => /# CONTENTS/.test(entry.text)));
  assert.ok(secondVolume.some(entry => /# PREFACE/.test(entry.text)));
});
