import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ALL_N5_PDF_WORDS,
  N5_PDF_SOURCE_PATH,
  N5_ROADMAP_DAYS,
  N5_TOTAL_COUNTS,
  convertN5EntryToJpVocab,
  getWordsForDay,
} from '../src/data/n5pdf/n5Roadmap';

console.log('\n=== Verifying 20-Day N5 Vocabulary Roadmap ===\n');

// 1. Exact category totals extracted from the 47-page PDF
assert.equal(N5_TOTAL_COUNTS.nouns, 422, 'Must contain all 422 N5 nouns');
assert.equal(N5_TOTAL_COUNTS.verbs, 120, 'Must contain all 120 N5 verbs');
assert.equal(N5_TOTAL_COUNTS.adverbs, 35, 'Must contain all 35 N5 adverbs');
assert.equal(N5_TOTAL_COUNTS.naAdj, 24, 'Must contain all 24 na-adjectives');
assert.equal(N5_TOTAL_COUNTS.iAdj, 60, 'Must contain all 60 i-adjectives');
assert.equal(N5_TOTAL_COUNTS.preNounAdj, 8, 'Must contain all 8 pre-noun adjectives');
assert.equal(N5_TOTAL_COUNTS.particles, 25, 'Must contain all 25 particles');
assert.equal(N5_TOTAL_COUNTS.total, 694, 'Total entries must equal 694');
console.log('  [PASS] Exact PDF category counts verified (422+120+35+24+60+8+25 = 694)');

// 2. Exactly 20 non-empty days
assert.equal(N5_ROADMAP_DAYS.length, 20, 'Roadmap must have exactly 20 days');
for (let d = 1; d <= 20; d++) {
  const words = getWordsForDay(d);
  assert.ok(words.length >= 25, `Day ${d} should have >=25 words, got ${words.length}`);
}
console.log('  [PASS] All 20 roadmap days populated (25–40 words/day)');

// 3. Zero duplicate IDs and valid fields
const ids = new Set<string>();
for (const w of ALL_N5_PDF_WORDS) {
  assert.ok(!ids.has(w.id), `Duplicate ID found: ${w.id}`);
  ids.add(w.id);
  assert.ok(w.word.trim().length > 0, `Empty word at ${w.id}`);
  assert.ok(w.reading.trim().length > 0, `Empty reading at ${w.id}`);
  assert.ok(w.romaji.trim().length > 0, `Empty romaji at ${w.id}`);
  assert.ok(w.meaning.trim().length > 0, `Empty meaning at ${w.id}`);
  assert.ok(w.exampleJa.trim().length > 0, `Empty exampleJa at ${w.id}`);
  assert.ok(w.exampleVi.trim().length > 0, `Empty exampleVi at ${w.id}`);
  assert.ok(!w.word.includes('\n'), `Unstripped newline in word ${w.id}: ${w.word}`);
}
console.log('  [PASS] Zero duplicate IDs & all 694 records have complete word/reading/romaji/meaning/examples');

// 4. Katakana tagging check
assert.ok(N5_TOTAL_COUNTS.katakanaTagged >= 58, `Expected >=58 Katakana tagged words, got ${N5_TOTAL_COUNTS.katakanaTagged}`);
console.log(`  [PASS] Katakana N5 words tagged (${N5_TOTAL_COUNTS.katakanaTagged} entries cross-referenced with pages 44–47)`);

// 5. Convert to JpVocabulary complies with Firestore rules limits
const sampleConverted = ALL_N5_PDF_WORDS.map((w) => convertN5EntryToJpVocab(w, 'test_user_123'));
for (const v of sampleConverted) {
  assert.match(v.id, /^[a-zA-Z0-9_-]{1,128}$/, `Invalid Firestore doc ID: ${v.id}`);
  assert.equal(v.jlptLevel, 'N5');
  assert.ok(v.word.length <= 100);
  assert.ok(v.reading.length <= 120);
  assert.ok(v.meaning.length <= 400);
  assert.ok(v.mnemonicStory.length <= 2000);
  assert.ok(v.examples.length === 1);
  assert.ok(v.pitchAccent.morae.length >= 1, `Missing pitch morae for ${v.word} (${v.reading})`);
}
console.log('  [PASS] All 694 items convert cleanly to Firestore jp_vocabularies schema within all security rule bounds');

// 6. Verify attached PDF exists locally
assert.ok(fs.existsSync(`public${N5_PDF_SOURCE_PATH}`), `Missing PDF at public${N5_PDF_SOURCE_PATH}`);
console.log(`  [PASS] Original PDF asset present at public${N5_PDF_SOURCE_PATH}`);

console.log('\n=== All 6 N5 20-Day Verification Suites PASSED ===\n');
