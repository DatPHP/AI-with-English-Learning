import { N5_NOUNS_PART1, type N5RawEntry } from './nounsPart1';
import { N5_NOUNS_PART2 } from './nounsPart2';
import { N5_VERBS } from './verbs';
import {
  N5_ADVERBS,
  N5_I_ADJ,
  N5_KATAKANA_SET,
  N5_NA_ADJ,
  N5_PARTICLES,
  N5_PRE_NOUN_ADJ,
} from './others';
import type { JpVocabulary } from '../../types/japanese';
import {
  buildDeterministicVisualScene,
  buildPitchContour,
  extractKanjiCharacters,
  toHiraganaReading,
} from '../../lib/japaneseLinguistics';

export type N5Category =
  | 'Danh từ'
  | 'Động từ'
  | 'Trạng từ'
  | 'Tính từ Na'
  | 'Tính từ I'
  | 'Tính từ trước N'
  | 'Trợ từ';

export interface N5PdfWord {
  id: string;
  num: number;
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  exampleJa: string;
  exampleVi: string;
  category: N5Category;
  isKatakana: boolean;
  day: number;
}

export interface N5RoadmapDay {
  day: number;
  title: string;
  subtitle: string;
  categories: N5Category[];
  themeAccent: string;
  words: N5PdfWord[];
}

export const N5_PDF_SOURCE_PATH = '/assets/aistudio/To__ng_Ho__p_tu___Vu__ng_N5_a05f2ed3.pdf';

const ALL_NOUNS: N5RawEntry[] = [...N5_NOUNS_PART1, ...N5_NOUNS_PART2];

function mapEntry(
  raw: N5RawEntry,
  prefix: string,
  category: N5Category,
  day: number
): N5PdfWord {
  const [num, word, romaji, meaning, exampleJa, exampleVi, readingOverride] = raw;
  const padded = String(num).padStart(3, '0');
  const reading = readingOverride || toHiraganaReading(romaji);
  return {
    id: `n5pdf_${prefix}_${padded}`,
    num,
    word,
    reading,
    romaji,
    meaning,
    exampleJa,
    exampleVi,
    category,
    isKatakana: N5_KATAKANA_SET.has(word),
    day,
  };
}

function buildDayPlan(): N5RoadmapDay[] {
  const days: N5RoadmapDay[] = [];

  // Days 1-12: 422 Nouns (~36/day, Day 12 has 26 nouns + review summary)
  const nounRanges: Array<[number, number, string, string]> = [
    [0, 36, 'Danh từ N5 · Phần 1', 'Màu sắc, gia đình, cơ thể, đồ dùng (あ–で)'],
    [36, 72, 'Danh từ N5 · Phần 2', 'Giao thông, trường học, thời gian (で–ご)'],
    [72, 108, 'Danh từ N5 · Phần 3', 'Ăn uống, thời tiết, số đếm (ご–ほ)'],
    [108, 144, 'Danh từ N5 · Phần 4', 'Sách vở, nhà cửa, phương tiện (ほ–か)'],
    [144, 180, 'Danh từ N5 · Phần 5', 'Công ty, sức khỏe, thiên nhiên (か–こ)'],
    [180, 216, 'Danh từ N5 · Phần 6', 'Ngày tháng, quán xá, thành phố (こ–ま)'],
    [216, 252, 'Danh từ N5 · Phần 7', 'Tần suất, phương hướng, mùa vụ (ま–な)'],
    [252, 288, 'Danh từ N5 · Phần 8', 'Con vật, sinh hoạt, con người (ね–お)'],
    [288, 324, 'Danh từ N5 · Phần 9', 'Lịch trình, du lịch, nấu ăn (お–さ)'],
    [324, 360, 'Danh từ N5 · Phần 10', 'Trang phục, việc nhà, thể thao (せ–す)'],
    [360, 396, 'Danh từ N5 · Phần 11', 'Vật dụng, thời gian, vị trí (た–う)'],
    [396, ALL_NOUNS.length, 'Danh từ N5 · Phần 12', 'Hoàn tất 422 danh từ N5 (う–ず)'],
  ];

  nounRanges.forEach(([start, end, title, subtitle], idx) => {
    const day = idx + 1;
    const words = ALL_NOUNS.slice(start, end).map((e) => mapEntry(e, 'n', 'Danh từ', day));
    days.push({
      day,
      title,
      subtitle,
      categories: ['Danh từ'],
      themeAccent: '#3730A3',
      words,
    });
  });

  // Days 13-15: 120 Verbs (40/day)
  days.push({
    day: 13,
    title: 'Động từ N5 · Phần 1',
    subtitle: 'Hành động cơ bản hằng ngày (#1–#40)',
    categories: ['Động từ'],
    themeAccent: '#0369A1',
    words: N5_VERBS.slice(0, 40).map((e) => mapEntry(e, 'v', 'Động từ', 13)),
  });
  days.push({
    day: 14,
    title: 'Động từ N5 · Phần 2',
    subtitle: 'Giao tiếp, di chuyển & sinh hoạt (#41–#80)',
    categories: ['Động từ'],
    themeAccent: '#0369A1',
    words: N5_VERBS.slice(40, 80).map((e) => mapEntry(e, 'v', 'Động từ', 14)),
  });
  days.push({
    day: 15,
    title: 'Động từ N5 · Phần 3',
    subtitle: 'Hoàn tất 120 động từ N5 (#81–#120)',
    categories: ['Động từ'],
    themeAccent: '#0369A1',
    words: N5_VERBS.slice(80, 120).map((e) => mapEntry(e, 'v', 'Động từ', 15)),
  });

  // Day 16: 35 Adverbs
  days.push({
    day: 16,
    title: 'Trạng từ N5',
    subtitle: 'Tần suất, mức độ & hội thoại (#1–#35)',
    categories: ['Trạng từ'],
    themeAccent: '#047857',
    words: N5_ADVERBS.map((e) => mapEntry(e, 'adv', 'Trạng từ', 16)),
  });

  // Day 17: 24 Na-adjectives + 8 Pre-noun adjectives
  days.push({
    day: 17,
    title: 'Tính từ Na & định danh',
    subtitle: '24 tính từ đuôi な + 8 tính từ trước danh từ',
    categories: ['Tính từ Na', 'Tính từ trước N'],
    themeAccent: '#B45309',
    words: [
      ...N5_NA_ADJ.map((e) => mapEntry(e, 'na', 'Tính từ Na', 17)),
      ...N5_PRE_NOUN_ADJ.map((e) => mapEntry(e, 'pn', 'Tính từ trước N', 17)),
    ],
  });

  // Day 18: I-adjectives Part 1 (#1-30)
  days.push({
    day: 18,
    title: 'Tính từ đuôi い · Phần 1',
    subtitle: 'Màu sắc, kích thước, cảm giác (#1–#30)',
    categories: ['Tính từ I'],
    themeAccent: '#C2410C',
    words: N5_I_ADJ.slice(0, 30).map((e) => mapEntry(e, 'ia', 'Tính từ I', 18)),
  });

  // Day 19: I-adjectives Part 2 (#31-60)
  days.push({
    day: 19,
    title: 'Tính từ đuôi い · Phần 2',
    subtitle: 'Hoàn tất 60 tính từ đuôi い (#31–#60)',
    categories: ['Tính từ I'],
    themeAccent: '#C2410C',
    words: N5_I_ADJ.slice(30, 60).map((e) => mapEntry(e, 'ia', 'Tính từ I', 19)),
  });

  // Day 20: 25 Particles + Katakana mastery review badge
  days.push({
    day: 20,
    title: 'Trợ từ N5 & Về đích',
    subtitle: '25 trợ từ cốt lõi + tổng duyệt Katakana N5',
    categories: ['Trợ từ'],
    themeAccent: '#6D28D9',
    words: N5_PARTICLES.map((e) => mapEntry(e, 'p', 'Trợ từ', 20)),
  });

  return days;
}

export const N5_ROADMAP_DAYS: N5RoadmapDay[] = buildDayPlan();

export const ALL_N5_PDF_WORDS: N5PdfWord[] = N5_ROADMAP_DAYS.flatMap((d) => d.words);

export const N5_TOTAL_COUNTS = {
  total: ALL_N5_PDF_WORDS.length,
  nouns: ALL_NOUNS.length,
  verbs: N5_VERBS.length,
  adverbs: N5_ADVERBS.length,
  naAdj: N5_NA_ADJ.length,
  iAdj: N5_I_ADJ.length,
  preNounAdj: N5_PRE_NOUN_ADJ.length,
  particles: N5_PARTICLES.length,
  katakanaTagged: ALL_N5_PDF_WORDS.filter((w) => w.isKatakana).length,
};

export function getWordsForDay(day: number): N5PdfWord[] {
  return N5_ROADMAP_DAYS.find((d) => d.day === day)?.words || [];
}

/**
 * Convert an extracted N5 PDF entry into a full JpVocabulary item compatible
 * with the isolated Japanese Firestore schema (`jp_vocabularies`).
 */
export function convertN5EntryToJpVocab(entry: N5PdfWord, userId: string): JpVocabulary {
  const now = new Date().toISOString();
  const safeReading = entry.reading.replace(/〜/g, '').trim() || entry.word;
  const kanjiList = extractKanjiCharacters(entry.word);
  const categoryLabel = entry.isKatakana ? `${entry.category} · Katakana` : entry.category;
  const visualScene = buildDeterministicVisualScene(
    entry.word,
    entry.meaning,
    categoryLabel,
    'N5'
  );

  return {
    id: `${entry.id}_${userId.slice(0, 6)}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
    userId,
    word: entry.word,
    reading: safeReading,
    romaji: entry.romaji,
    meaning: entry.meaning,
    hanViet: entry.isKatakana ? 'Từ ngoại lai (Katakana)' : kanjiList.length > 0 ? 'Từ N5 chuẩn PDF' : 'Từ thuần Nhật',
    jlptLevel: 'N5',
    partOfSpeech: entry.category,
    category: categoryLabel,
    pitchAccent: buildPitchContour(safeReading, 0),
    tokens:
      kanjiList.length > 0
        ? [{ surface: entry.word, reading: safeReading }]
        : [{ surface: entry.word }],
    kanjiList,
    examples: [
      {
        japanese: entry.exampleJa,
        romaji: entry.romaji,
        vietnamese: entry.exampleVi,
        context: `Ngày ${entry.day} · 20 ngày chinh phục N5`,
      },
    ],
    mnemonicStory: `Ngày ${entry.day}/20 — ${entry.category}: Ghi nhớ "${entry.word}" (${entry.romaji}) qua câu thực tế: "${entry.exampleVi}".`,
    visualScene,
    tags: ['n5_20_days', `day_${entry.day}`, ...(entry.isKatakana ? ['katakana'] : [])],
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    lapses: 0,
    nextReviewAt: now,
    masteryLevel: 0,
    createdAt: now,
    updatedAt: now,
  };
}
