import type { JpRelationType, JpVocabulary, JpWordLink } from '../types/japanese';
import { extractKanjiCharacters } from './japaneseLinguistics';

// Curated high-frequency transitive/intransitive & synonym/antonym pairs across N5-N2
const TRANSITIVITY_PAIRS: Array<[string, string, string]> = [
  ['開ける', '開く', 'Tha/Tự động từ: mở'],
  ['閉める', '閉まる', 'Tha/Tự động từ: đóng'],
  ['つける', 'つく', 'Tha/Tự động từ: bật / sáng'],
  ['消す', '消える', 'Tha/Tự động từ: tắt / biến mất'],
  ['始める', '始まる', 'Tha/Tự động từ: bắt đầu'],
  ['終わる', '終える', 'Tự/Tha động từ: kết thúc'],
  ['変える', '変わる', 'Tha/Tự động từ: thay đổi'],
  ['決める', '決まる', 'Tha/Tự động từ: quyết định'],
  ['集める', '集まる', 'Tha/Tự động từ: tập trung'],
  ['伝える', '伝わる', 'Tha/Tự động từ: truyền đạt'],
  ['続ける', '続く', 'Tha/Tự động từ: tiếp tục'],
  ['見つける', '見つかる', 'Tha/Tự động từ: tìm thấy'],
];

const ANTONYM_PAIRS: Array<[string, string, string]> = [
  ['高い', '安い', 'Trái nghĩa: đắt / rẻ'],
  ['多い', '少ない', 'Trái nghĩa: nhiều / ít'],
  ['早い', '遅い', 'Trái nghĩa: sớm / muộn'],
  ['便利', '不便', 'Trái nghĩa: tiện lợi / bất tiện'],
  ['成功', '失敗', 'Trái nghĩa: thành công / thất bại'],
  ['増加', '減少', 'Trái nghĩa: tăng / giảm'],
  ['複雑', '簡単', 'Trái nghĩa: phức tạp / đơn giản'],
  ['開始', '終了', 'Trái nghĩa: bắt đầu / kết thúc'],
  ['大切', '不要', 'Trái nghĩa: quan trọng / không cần'],
];

function canonicalPairKey(a: string, b: string, rel: JpRelationType): string {
  const [x, y] = a < b ? [a, b] : [b, a];
  return `${x}::${y}::${rel}`;
}

function normalizeHanVietParts(hanViet: string): string[] {
  return (hanViet || '')
    .toUpperCase()
    .split(/[\s,;/・-]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
}

/**
 * Automatically discover semantic, Kanji, Han-Viet, transitivity, antonym, and topic links
 * between a new word and existing Japanese vocabulary items.
 */
export function discoverWordLinks(
  target: JpVocabulary,
  existingWords: JpVocabulary[],
  userId: string
): JpWordLink[] {
  const now = new Date().toISOString();
  const seen = new Set<string>();
  const links: JpWordLink[] = [];
  const targetKanji = new Set(
    target.kanjiList && target.kanjiList.length > 0
      ? target.kanjiList
      : extractKanjiCharacters(target.word)
  );
  const targetHanViet = new Set(normalizeHanVietParts(target.hanViet));

  const pushLink = (
    other: JpVocabulary,
    relationType: JpRelationType,
    label: string,
    strength: number
  ) => {
    const key = canonicalPairKey(target.id, other.id, relationType);
    if (seen.has(key)) return;
    seen.add(key);
    links.push({
      id: `link_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
      userId,
      sourceWordId: target.id,
      targetWordId: other.id,
      sourceWord: target.word,
      targetWord: other.word,
      relationType,
      label: label.slice(0, 150),
      strength: Math.max(0.1, Math.min(1, Number(strength.toFixed(2)))),
      createdAt: now,
    });
  };

  for (const other of existingWords) {
    if (!other || other.id === target.id) continue;

    // 1. Transitivity pair check (highest pedagogical priority)
    const transPair = TRANSITIVITY_PAIRS.find(
      ([a, b]) => (a === target.word && b === other.word) || (b === target.word && a === other.word)
    );
    if (transPair) {
      pushLink(other, 'transitivity_pair', transPair[2], 0.96);
    }

    // 2. Antonym pair check
    const antPair = ANTONYM_PAIRS.find(
      ([a, b]) => (a === target.word && b === other.word) || (b === target.word && a === other.word)
    );
    if (antPair) {
      pushLink(other, 'antonym', antPair[2], 0.92);
    }

    // 3. Shared Kanji check
    const otherKanji =
      other.kanjiList && other.kanjiList.length > 0
        ? other.kanjiList
        : extractKanjiCharacters(other.word);
    const sharedKanji = otherKanji.filter((k) => targetKanji.has(k));
    if (sharedKanji.length > 0) {
      pushLink(
        other,
        'shared_kanji',
        `Chung chữ Hán: ${sharedKanji.join('・')}`,
        Math.min(0.95, 0.72 + sharedKanji.length * 0.12)
      );
      continue; // Avoid double-cluttering identical words with weaker topic links
    }

    // 4. Shared Han-Viet root syllable check
    const otherHanViet = normalizeHanVietParts(other.hanViet);
    const sharedHv = otherHanViet.filter((hv) => targetHanViet.has(hv));
    if (sharedHv.length > 0) {
      pushLink(other, 'shared_hanviet', `Chung âm Hán-Việt: ${sharedHv.join(', ')}`, 0.74);
      continue;
    }

    // 5. Same daily-life topic cluster check
    if (
      target.category &&
      other.category &&
      target.category.toLowerCase() === other.category.toLowerCase()
    ) {
      pushLink(other, 'topic_cluster', `Cùng chủ đề: ${target.category}`, 0.52);
    }
  }

  return links;
}

/**
 * Rebuild deduplicated link network across the full Japanese vocabulary deck.
 */
export function rebuildAllLinks(words: JpVocabulary[], userId: string): JpWordLink[] {
  const seen = new Set<string>();
  const result: JpWordLink[] = [];
  for (let i = 0; i < words.length; i++) {
    const discovered = discoverWordLinks(words[i], words.slice(i + 1), userId);
    for (const link of discovered) {
      const key = canonicalPairKey(link.sourceWordId, link.targetWordId, link.relationType);
      if (!seen.has(key)) {
        seen.add(key);
        result.push(link);
      }
    }
  }
  return result;
}
