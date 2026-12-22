import * as wanakana from 'wanakana';
import TinySegmenter from 'tiny-segmenter';
import type {
  JlptLevel,
  JpPitchAccent,
  JpPitchMora,
  JpVisualMotif,
  JpVisualScene,
  PitchAccentType,
} from '../types/japanese';

const segmenter = new TinySegmenter();

const SMALL_KANA = new Set([
  'ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ゎ',
  'ャ', 'ュ', 'ョ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ', 'ヮ',
]);

/**
 * Segment Japanese text into natural word tokens using TinySegmenter.
 */
export function segmentJapanese(text: string): string[] {
  if (!text || !text.trim()) return [];
  return segmenter
    .segment(text.trim())
    .map((tok) => tok.trim())
    .filter((tok) => tok.length > 0);
}

/**
 * Extract unique CJK Kanji characters from any Japanese string.
 */
export function extractKanjiCharacters(text: string): string[] {
  const seen = new Set<string>();
  for (const ch of text) {
    if (wanakana.isKanji(ch) && !seen.has(ch)) {
      seen.add(ch);
    }
  }
  return Array.from(seen);
}

/**
 * Convert Romaji/mixed input to Hiragana, Katakana, or Romaji via wanakana.
 * Use imeMode=true while typing live; imeMode=false when converting a finished word.
 */
export function convertRomajiToKana(
  input: string,
  mode: 'hiragana' | 'katakana' | 'romaji' = 'hiragana',
  options: { imeMode?: boolean } = {}
): string {
  if (!input) return '';
  const imeMode = options.imeMode ?? true;
  if (mode === 'hiragana') return wanakana.toHiragana(input, { IMEMode: imeMode });
  if (mode === 'katakana') return wanakana.toKatakana(input, { IMEMode: imeMode });
  return wanakana.toRomaji(input);
}

export function toHiraganaReading(input: string): string {
  if (!input) return '';
  return wanakana.toHiragana(input);
}

export function toRomajiReading(input: string): string {
  if (!input) return '';
  return wanakana.toRomaji(input);
}

export function hasJapaneseCharacters(text: string): boolean {
  return wanakana.isJapanese(text) || Array.from(text).some((ch) => wanakana.isJapanese(ch));
}

export function detectScriptSummary(text: string): {
  hasKanji: boolean;
  hasHiragana: boolean;
  hasKatakana: boolean;
  hasRomaji: boolean;
} {
  let hasKanji = false;
  let hasHiragana = false;
  let hasKatakana = false;
  let hasRomaji = false;
  for (const ch of text) {
    if (wanakana.isKanji(ch)) hasKanji = true;
    else if (wanakana.isHiragana(ch)) hasHiragana = true;
    else if (wanakana.isKatakana(ch)) hasKatakana = true;
    else if (/[a-zA-Z]/.test(ch)) hasRomaji = true;
  }
  return { hasKanji, hasHiragana, hasKatakana, hasRomaji };
}

/**
 * Split a kana reading into Japanese phonological morae (e.g., きょう -> ['きょ', 'う']).
 */
export function splitIntoMorae(reading: string): string[] {
  const clean = wanakana.toHiragana(reading).replace(/[\s・ー、。！？「」()（）]/g, '');
  const chars = Array.from(clean);
  const morae: string[] = [];
  for (const ch of chars) {
    if (SMALL_KANA.has(ch) && morae.length > 0) {
      morae[morae.length - 1] += ch;
    } else if (wanakana.isHiragana(ch) || wanakana.isKatakana(ch) || ch === 'ー') {
      morae.push(ch);
    }
  }
  return morae;
}

/**
 * Compute Tokyo standard pitch accent contour (H/L per mora) from downstep index.
 * - 0: Heiban (平板): L H H H ... (stays high on following particle)
 * - 1: Atamadaka (頭高): H L L L ...
 * - 2..n-1: Nakadaka (中高): L H ... H L ...
 * - n: Odaka (尾高): L H ... H (drops on following particle)
 */
export function buildPitchContour(reading: string, patternIndex: number): JpPitchAccent {
  const moraeText = splitIntoMorae(reading);
  if (moraeText.length === 0) {
    return {
      pattern: 0,
      type: 'unknown',
      labelVi: 'Chưa xác định',
      morae: [],
    };
  }

  const n = moraeText.length;
  const clamped = Number.isFinite(patternIndex) ? Math.max(0, Math.min(Math.round(patternIndex), n)) : 0;

  let type: PitchAccentType;
  let labelVi: string;
  if (clamped === 0) {
    type = 'heiban';
    labelVi = '平板 (Heiban · Ngang bằng)';
  } else if (clamped === 1) {
    type = 'atamadaka';
    labelVi = '頭高 (Atamadaka · Cao đầu)';
  } else if (clamped === n) {
    type = 'odaka';
    labelVi = '尾高 (Odaka · Cao cuối, hạ ở trợ từ)';
  } else {
    type = 'nakadaka';
    labelVi = `中高 (Nakadaka · Hạ sau phách ${clamped})`;
  }

  const morae: JpPitchMora[] = moraeText.map((mora, idx) => {
    const pos = idx + 1; // 1-based mora index
    let pitch: 'H' | 'L';
    if (clamped === 0) {
      pitch = pos === 1 ? 'L' : 'H';
    } else if (clamped === 1) {
      pitch = pos === 1 ? 'H' : 'L';
    } else {
      pitch = pos === 1 ? 'L' : pos <= clamped ? 'H' : 'L';
    }
    return { mora, pitch };
  });

  return { pattern: clamped, type, labelVi, morae };
}

const MOTIF_PALETTES: Record<JpVisualMotif, JpVisualScene['palette']> = {
  food: { bgFrom: '#FFF7ED', bgTo: '#FFEDD5', accent: '#C2410C', ink: '#431407', surface: '#FFFFFF' },
  transit: { bgFrom: '#EFF6FF', bgTo: '#DBEAFE', accent: '#1D4ED8', ink: '#1E293B', surface: '#FFFFFF' },
  work: { bgFrom: '#F1F5F9', bgTo: '#E2E8F0', accent: '#334155', ink: '#0F172A', surface: '#FFFFFF' },
  study: { bgFrom: '#EEF2FF', bgTo: '#E0E7FF', accent: '#4338CA', ink: '#1E1B4B', surface: '#FFFFFF' },
  nature: { bgFrom: '#ECFDF5', bgTo: '#D1FAE5', accent: '#047857', ink: '#064E3B', surface: '#FFFFFF' },
  home: { bgFrom: '#FEFCE8', bgTo: '#FEF3C7', accent: '#B45309', ink: '#451A03', surface: '#FFFFFF' },
  emotion: { bgFrom: '#FFF1F2', bgTo: '#FFE4E6', accent: '#BE123C', ink: '#4C0519', surface: '#FFFFFF' },
  city: { bgFrom: '#F0F9FF', bgTo: '#E0F2FE', accent: '#0369A1', ink: '#0C4A6E', surface: '#FFFFFF' },
  culture: { bgFrom: '#FAF5FF', bgTo: '#F3E8FF', accent: '#6D28D9', ink: '#2E1065', surface: '#FFFFFF' },
  shopping: { bgFrom: '#FFFBEB', bgTo: '#FDE68A', accent: '#D97706', ink: '#451A03', surface: '#FFFFFF' },
  health: { bgFrom: '#F0FDFA', bgTo: '#CCFBF1', accent: '#0F766E', ink: '#134E4A', surface: '#FFFFFF' },
  time: { bgFrom: '#F8FAFC', bgTo: '#E2E8F0', accent: '#475569', ink: '#0F172A', surface: '#FFFFFF' },
};

function hasWord(text: string, terms: string[]): boolean {
  return terms.some((term) => {
    if (/[^\x00-\x7F]/.test(term) && /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+$/u.test(term)) {
      return text.includes(term);
    }
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^\\p{L}])${escaped}([^\\p{L}]|$)`, 'iu').test(text);
  });
}

export function inferVisualMotif(category: string, meaning: string, word: string): JpVisualMotif {
  const hay = `${category} ${meaning} ${word}`.toLowerCase();
  if (hasWord(hay, ['văn hóa', 'lễ hội', 'chùa', 'đền', 'kimono', 'truyền thống', 'nghệ thuật', 'culture', '神社', '寺', '祭', '和', '茶道'])) return 'culture';
  if (hasWord(hay, ['ăn', 'uống', 'ăn uống', 'quán ăn', 'bữa', 'cơm', 'trà', 'cà phê', 'nấu', 'mì', 'sushi', 'ramen', 'ẩm thực', 'food', 'eat', 'drink', '食', '飲', '茶', '飯', '寿司'])) return 'food';
  if (hasWord(hay, ['ga', 'tàu', 'xe', 'đường', 'chuyển tuyến', 'du lịch', 'giao thông', 'transit', 'train', 'station', '駅', '電', '車', '旅', '道'])) return 'transit';
  if (hasWord(hay, ['công việc', 'văn phòng', 'họp', 'công ty', 'kinh doanh', 'sếp', 'dự án', 'work', 'office', '会', '社', '仕', '事', '業'])) return 'work';
  if (hasWord(hay, ['học', 'sách', 'trường', 'thi', 'giáo dục', 'ngôn ngữ', 'chữ', 'đọc', 'viết', 'study', 'school', '学', '校', '本', '読', '書', '試'])) return 'study';
  if (hasWord(hay, ['trời', 'hoa', 'mưa', 'núi', 'biển', 'cây', 'mùa', 'thời tiết', 'nature', '山', '川', '花', '雨', '海', '木', '空'])) return 'nature';
  if (hasWord(hay, ['nhà', 'phòng', 'ngủ', 'cửa', 'gia đình', 'home', 'house', '家', '部', '屋', '寝', '族'])) return 'home';
  if (hasWord(hay, ['vui', 'buồn', 'yêu', 'giận', 'cảm xúc', 'tim', 'hạnh phúc', 'lo', 'sợ', 'emotion', '心', '喜', '楽', '悲', '愛', '安'])) return 'emotion';
  if (hasWord(hay, ['mua', 'bán', 'tiền', 'giá', 'cửa hàng', 'siêu thị', 'shopping', '買', '売', '店', '円', '金'])) return 'shopping';
  if (hasWord(hay, ['bệnh', 'thuốc', 'sức khỏe', 'bác sĩ', 'tập', 'khỏe', 'health', '病', '院', '薬', '体', '健'])) return 'health';
  if (hasWord(hay, ['giờ', 'ngày', 'tuần', 'tháng', 'năm', 'sáng', 'tối', 'thời gian', 'time', '時', '日', '週', '月', '年', '朝', '夜'])) return 'time';
  return 'city';
}

export function buildDeterministicVisualScene(
  word: string,
  meaning: string,
  category: string,
  jlptLevel: JlptLevel,
  hanViet?: string
): JpVisualScene {
  const motif = inferVisualMotif(category, meaning, word);
  const palette = MOTIF_PALETTES[motif];
  const settingMap: Record<JpVisualMotif, string> = {
    food: 'Quán ăn ấm cúng tại Tokyo',
    transit: 'Nhà ga tàu điện buổi sáng',
    work: 'Văn phòng hiện đại Shibuya',
    study: 'Thư viện yên tĩnh cạnh cửa sổ',
    nature: 'Công viên lá phong Kyoto',
    home: 'Căn hộ kiểu Nhật ngập nắng',
    emotion: 'Con phố hoàng hôn dịu nhẹ',
    city: 'Góc phố Nhật Bản sạch sẽ',
    culture: 'Ngôi đền gỗ truyền thống',
    shopping: 'Khu mua sắm sầm uất',
    health: 'Phòng khám sáng sủa thoáng đãng',
    time: 'Đồng hồ treo tường bên bàn học',
  };

  return {
    motif,
    palette,
    setting: settingMap[motif],
    mood: jlptLevel === 'N5' ? 'Gần gũi · Rõ nét' : jlptLevel === 'N4' ? 'Sinh động · Đời thường' : jlptLevel === 'N3' ? 'Tinh tế · Thực tiễn' : 'Trang nhã · Sâu sắc',
    elements: [word, category || 'Từ vựng', jlptLevel],
    captionVi: `Ghi nhớ "${word}" (${meaning}) trong bối cảnh ${settingMap[motif].toLowerCase()}.`,
    hanVietVisualCue: hanViet ? `Âm Hán-Việt: ${hanViet}` : undefined,
  };
}
