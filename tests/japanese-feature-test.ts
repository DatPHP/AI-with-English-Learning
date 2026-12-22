import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  buildDeterministicVisualScene,
  buildPitchContour,
  convertRomajiToKana,
  detectScriptSummary,
  extractKanjiCharacters,
  segmentJapanese,
  splitIntoMorae,
  toRomajiReading,
} from '../src/lib/japaneseLinguistics';
import { calculateNextSm2Review, computeRetentionStats, getDueWords } from '../src/lib/japaneseSrs';
import { discoverWordLinks, rebuildAllLinks } from '../src/lib/japaneseLinker';
import {
  buildStarterGrammar,
  buildStarterKanji,
  buildStarterVocabulary,
} from '../src/data/japaneseStarterData';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';

type TestCase = { name: string; run: () => Promise<void> | void };

const results: Array<{ id: number; name: string; status: 'PASS' | 'FAIL'; ms: number; detail?: string }> = [];

async function runSuite(tests: TestCase[]) {
  console.log(`\n=== Running ${tests.length} Japanese Feature Verification Tests ===\n`);
  for (let i = 0; i < tests.length; i++) {
    const t = tests[i];
    const start = Date.now();
    try {
      await t.run();
      const ms = Date.now() - start;
      results.push({ id: i + 1, name: t.name, status: 'PASS', ms });
      console.log(`  [PASS] #${String(i + 1).padStart(2, '0')} (${ms}ms) — ${t.name}`);
    } catch (err: any) {
      const ms = Date.now() - start;
      const msg = err?.message || String(err);
      results.push({ id: i + 1, name: t.name, status: 'FAIL', ms, detail: msg });
      console.error(`  [FAIL] #${String(i + 1).padStart(2, '0')} (${ms}ms) — ${t.name}\n         ${msg}`);
    }
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.length - passed;
  console.log(`\n=== Summary: ${passed}/${results.length} PASSED, ${failed} FAILED ===\n`);
  if (failed > 0) process.exit(1);
}

const tests: TestCase[] = [
  {
    name: 'Test 01: wanakana Romaji ↔ Hiragana ↔ Katakana conversion & script detection',
    run: () => {
      assert.equal(convertRomajiToKana('taberu', 'hiragana', { imeMode: false }), 'たべる');
      assert.equal(convertRomajiToKana('ra-men', 'katakana', { imeMode: false }), 'ラーメン');
      assert.equal(convertRomajiToKana('ra-men', 'katakana', { imeMode: true }), 'ラーメn');
      assert.equal(toRomajiReading('しょくどう'), 'shokudou');
      const script = detectScriptSummary('駅でラーメンをeat');
      assert.equal(script.hasKanji, true);
      assert.equal(script.hasHiragana, true);
      assert.equal(script.hasKatakana, true);
      assert.equal(script.hasRomaji, true);
    },
  },
  {
    name: 'Test 02: tiny-segmenter Japanese morphological segmentation',
    run: () => {
      const tokens = segmentJapanese('図書館で日本語を勉強します');
      assert.ok(tokens.length >= 4, `Expected >=4 segments, got ${tokens.length}: ${JSON.stringify(tokens)}`);
      assert.ok(tokens.includes('図書館'), 'Should isolate 図書館');
      assert.ok(tokens.includes('日本語'), 'Should isolate 日本語');
    },
  },
  {
    name: 'Test 03: Kanji extraction & deduplication',
    run: () => {
      const chars = extractKanjiCharacters('乗り換える・食べる・食');
      assert.deepEqual(chars, ['乗', '換', '食']);
      assert.deepEqual(extractKanjiCharacters('ひらがなカタカナ123'), []);
    },
  },
  {
    name: 'Test 04: Mora splitting & Tokyo Pitch Accent contours (Heiban/Atamadaka/Nakadaka/Odaka)',
    run: () => {
      assert.deepEqual(splitIntoMorae('きょう'), ['きょ', 'う']);
      const heiban = buildPitchContour('さくら', 0);
      assert.equal(heiban.type, 'heiban');
      assert.deepEqual(heiban.morae.map((m) => m.pitch), ['L', 'H', 'H']);

      const atama = buildPitchContour('いのち', 1);
      assert.equal(atama.type, 'atamadaka');
      assert.deepEqual(atama.morae.map((m) => m.pitch), ['H', 'L', 'L']);

      const naka = buildPitchContour('たべる', 2);
      assert.equal(naka.type, 'nakadaka');
      assert.deepEqual(naka.morae.map((m) => m.pitch), ['L', 'H', 'L']);

      const odaka = buildPitchContour('おとこ', 3);
      assert.equal(odaka.type, 'odaka');
      assert.deepEqual(odaka.morae.map((m) => m.pitch), ['L', 'H', 'H']);
    },
  },
  {
    name: 'Test 05: SM-2 Spaced Repetition transitions, ease floor, lapses & due queue',
    run: () => {
      const now = new Date('2026-12-22T00:00:00.000Z');
      const initial = { interval: 0, easeFactor: 2.5, repetitions: 0, lapses: 0, masteryLevel: 0 };

      const g1 = calculateNextSm2Review(initial, 4, now);
      assert.equal(g1.repetitions, 1);
      assert.equal(g1.interval, 1);
      assert.ok(g1.masteryLevel > 0);

      const g2 = calculateNextSm2Review(g1, 4, now);
      assert.equal(g2.repetitions, 2);
      assert.equal(g2.interval, 6);

      const g3 = calculateNextSm2Review(g2, 5, now);
      assert.ok(g3.interval > g2.interval, 'Easy review must grow interval');
      assert.ok(g3.easeFactor > g2.easeFactor, 'Easy review must raise easeFactor');

      const forgot = calculateNextSm2Review({ ...g3, easeFactor: 1.35 }, 1, now);
      assert.equal(forgot.repetitions, 0);
      assert.equal(forgot.lapses, 1);
      assert.equal(forgot.easeFactor, 1.3, 'Ease factor must floor at 1.3');
      assert.ok(forgot.masteryLevel < g3.masteryLevel);
    },
  },
  {
    name: 'Test 06: Auto-Linking Engine (Kanji, Han-Viet, Transitivity, Antonym, Deduplication)',
    run: () => {
      const starter = buildStarterVocabulary('user_test');
      const links = rebuildAllLinks(starter, 'user_test');
      assert.ok(links.length >= 6, `Expected >=6 auto-links, got ${links.length}`);
      assert.ok(links.some((l) => l.relationType === 'shared_kanji'), 'Must detect shared Kanji (e.g. 食)');
      assert.ok(links.some((l) => l.relationType === 'transitivity_pair'), 'Must detect 開ける↔開く or 伝える↔伝わる');
      assert.ok(links.some((l) => l.relationType === 'antonym'), 'Must detect 便利↔不便 or 成功↔失敗');

      // Ensure no self-links and no duplicate unordered pair of same relation
      const seen = new Set<string>();
      for (const l of links) {
        assert.notEqual(l.sourceWordId, l.targetWordId);
        const [a, b] = l.sourceWordId < l.targetWordId ? [l.sourceWordId, l.targetWordId] : [l.targetWordId, l.sourceWordId];
        const key = `${a}::${b}::${l.relationType}`;
        assert.ok(!seen.has(key), `Duplicate link detected: ${key}`);
        seen.add(key);
      }

      const target = starter.find((w) => w.word === '食べる')!;
      const direct = discoverWordLinks(target, starter, 'user_test');
      assert.ok(direct.some((d) => d.targetWord === '食堂' && d.relationType === 'shared_kanji'));
    },
  },
  {
    name: 'Test 07: Deterministic SVG visualScene builder covers all motifs cleanly',
    run: () => {
      const sFood = buildDeterministicVisualScene('寿司', 'sushi', 'Ẩm thực', 'N5', 'THỌ TY');
      assert.equal(sFood.motif, 'food');
      assert.match(sFood.palette.bgFrom, /^#[0-9A-Fa-f]{6}$/);
      assert.ok(sFood.captionVi.includes('寿司'));

      const sTransit = buildDeterministicVisualScene('電車', 'tàu điện', 'Giao thông', 'N5', 'ĐIỆN XA');
      assert.equal(sTransit.motif, 'transit');

      const sWork = buildDeterministicVisualScene('プロジェクト', 'dự án', 'Công việc', 'N3');
      assert.equal(sWork.motif, 'work');

      const sCulture = buildDeterministicVisualScene('神社', 'đền thờ', 'Văn hóa', 'N2', 'THẦN XÃ');
      assert.equal(sCulture.motif, 'culture');
    },
  },
  {
    name: 'Test 08: Curated N5-N2 curriculum integrity & isolated schema coverage',
    run: () => {
      const vocab = buildStarterVocabulary('u1');
      const kanji = buildStarterKanji('u1');
      const grammar = buildStarterGrammar('u1');
      const levels = ['N5', 'N4', 'N3', 'N2'] as const;

      for (const lvl of levels) {
        assert.ok(vocab.filter((v) => v.jlptLevel === lvl).length >= 4, `Need >=4 vocab for ${lvl}`);
        assert.ok(kanji.filter((k) => k.jlptLevel === lvl).length >= 3, `Need >=3 kanji for ${lvl}`);
        assert.ok(grammar.filter((g) => g.jlptLevel === lvl).length >= 3, `Need >=3 grammar for ${lvl}`);
      }

      for (const v of vocab) {
        assert.ok(v.word && v.reading && v.romaji && v.meaning && v.hanViet);
        assert.ok(v.pitchAccent.morae.length > 0);
        assert.ok(v.examples.length >= 1);
        assert.ok(v.imageUrl && v.imageUrl.startsWith('/src/assets/images/jp_'));
        assert.ok(fs.existsSync(`.${v.imageUrl}`), `Missing static image asset: ${v.imageUrl}`);
      }

      const due = getDueWords(vocab);
      assert.equal(due.length, vocab.length);
      const stats = computeRetentionStats(vocab);
      assert.equal(stats.total, vocab.length);
    },
  },
  {
    name: 'Test 09: Firestore blueprint & security rules isolation invariants',
    run: () => {
      const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));
      const rules = fs.readFileSync('firestore.rules', 'utf8');
      const expectedCollections = [
        'jp_vocabularies',
        'jp_kanji',
        'jp_grammar',
        'jp_word_links',
        'jp_grammar_reviews',
        'jp_agent_memory',
      ];
      for (const col of expectedCollections) {
        assert.ok(blueprint.entities[col], `Missing blueprint entity: ${col}`);
        assert.ok(rules.includes(`match /${col}/`), `Missing firestore rule block: ${col}`);
      }
      // Verify existing English collections remain intact
      for (const eng of ['users', 'flashcards', 'grammarBlogs', 'speakingChallenges', 'workshopProgress']) {
        assert.ok(blueprint.entities[eng], `Missing English entity: ${eng}`);
        assert.ok(rules.includes(`match /${eng}/`), `Missing English rule: ${eng}`);
      }
      assert.ok(rules.includes('isValidId('));
      assert.ok(rules.includes('hasOnly(['));
      assert.ok(rules.includes('affectedKeys().hasOnly(['));
    },
  },
  {
    name: 'Test 10: Live server GET /api/japanese/health & 400 validation guards',
    run: async () => {
      const hRes = await fetch(`${BASE_URL}/api/japanese/health`);
      assert.equal(hRes.status, 200);
      const hJson = await hRes.json();
      assert.equal(hJson.status, 'ok');
      assert.equal(hJson.module, 'japanese-n5-n2');
      assert.equal(hJson.model, 'gemini-helium');

      const badAnalyze = await fetch(`${BASE_URL}/api/japanese/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '' }),
      });
      assert.equal(badAnalyze.status, 400);

      const badGrammar = await fetch(`${BASE_URL}/api/japanese/grammar-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'review', sentence: '' }),
      });
      assert.equal(badGrammar.status, 400);

      const badMem = await fetch(`${BASE_URL}/api/japanese/memory-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(badMem.status, 400);
    },
  },
  {
    name: 'Test 11: Live AI POST /api/japanese/analyze + /api/japanese/memory-agent (gemini-helium)',
    run: async () => {
      const resA = await fetch(`${BASE_URL}/api/japanese/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '約束', preferredLevel: 'N4' }),
      });
      const dataA = await resA.json();
      assert.equal(resA.status, 200, `analyze failed: ${JSON.stringify(dataA)}`);
      assert.ok(dataA.word.includes('約束') || dataA.reading.includes('やくそく'));
      assert.ok(dataA.meaning && dataA.hanViet);
      assert.ok(Array.isArray(dataA.examples) && dataA.examples.length >= 1);
      assert.ok(dataA.visualScene && dataA.visualScene.palette?.bgFrom);

      const resM = await fetch(`${BASE_URL}/api/japanese/memory-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetWord: { word: dataA.word, reading: dataA.reading, meaning: dataA.meaning, hanViet: dataA.hanViet, jlptLevel: dataA.jlptLevel },
          existingVocab: [
            { word: '会議', reading: 'かいぎ', meaning: 'cuộc họp', hanViet: 'HỘI NGHỊ', jlptLevel: 'N3' },
            { word: '伝える', reading: 'つたえる', meaning: 'truyền đạt', hanViet: 'TRUYỀN', jlptLevel: 'N3' },
          ],
          weakWords: ['伝える'],
        }),
      });
      const dataM = await resM.json();
      assert.equal(resM.status, 200, `memory-agent failed: ${JSON.stringify(dataM)}`);
      assert.ok(dataM.mnemonicStory && dataM.hanVietBridge);
      assert.ok(Array.isArray(dataM.recommendedNextWords) && dataM.recommendedNextWords.length >= 1);
    },
  },
  {
    name: 'Test 12: Live AI POST /api/japanese/grammar-agent (error review + adaptive drill)',
    run: async () => {
      const resRev = await fetch(`${BASE_URL}/api/japanese/grammar-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'review',
          sentence: '私は図書館に日本語を勉強します。',
          jlptLevel: 'N5',
        }),
      });
      const dataRev = await resRev.json();
      assert.equal(resRev.status, 200, `grammar review failed: ${JSON.stringify(dataRev)}`);
      assert.ok(dataRev.correctedSentence.includes('で'), `Expected で correction, got: ${dataRev.correctedSentence}`);
      assert.ok(typeof dataRev.score === 'number' && dataRev.score >= 0 && dataRev.score <= 100);
      assert.ok(dataRev.explanationVi && dataRev.explanationVi.length > 10);

      const resDrill = await fetch(`${BASE_URL}/api/japanese/grammar-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'drill',
          grammarPattern: '〜ために vs 〜ように',
          jlptLevel: 'N3',
          recentMistakes: ['に -> で'],
        }),
      });
      const dataDrill = await resDrill.json();
      assert.equal(resDrill.status, 200, `grammar drill failed: ${JSON.stringify(dataDrill)}`);
      assert.ok(dataDrill.promptJapanese && Array.isArray(dataDrill.options) && dataDrill.options.length >= 2);
      assert.ok(dataDrill.options.includes(dataDrill.answer), 'Answer must match one of the options');
    },
  },
];

runSuite(tests);
