import { GoogleGenAI } from '@google/genai';
import type {
  JlptLevel,
  JpAnalyzeResult,
  JpGrammarDrill,
  JpGrammarReviewResult,
  JpMemoryAgentResult,
  JpVisualMotif,
} from '../types/japanese';
import {
  buildDeterministicVisualScene,
  extractKanjiCharacters,
  toHiraganaReading,
  toRomajiReading,
} from './japaneseLinguistics';

const GEMINI_MODEL = 'gemini-helium';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Missing server GEMINI_API_KEY environment variable.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractJsonObject<T>(rawText: string): T {
  const trimmed = (rawText || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error('AI returned an invalid JSON structure.');
  }
}

function normalizeJlpt(val: unknown, fallback: JlptLevel = 'N4'): JlptLevel {
  const s = String(val || '').toUpperCase().trim();
  if (s === 'N5' || s === 'N4' || s === 'N3' || s === 'N2') return s;
  return fallback;
}

const VALID_MOTIFS: JpVisualMotif[] = [
  'food', 'transit', 'work', 'study', 'nature', 'home',
  'emotion', 'city', 'culture', 'shopping', 'health', 'time',
];

function sanitizeHex(hex: unknown, fallback: string): string {
  const s = String(hex || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
}

async function callHeliumJson<T>(systemInstruction: string, prompt: string, schema: Record<string, unknown>): Promise<T> {
  const ai = getGeminiClient();
  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    store: false,
    system_instruction: systemInstruction,
    input: prompt,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema,
    },
  });

  const text = interaction.output_text || '';
  if (!text) {
    throw new Error('Empty response received from Japanese AI agent.');
  }
  return extractJsonObject<T>(text);
}

/**
 * Expert Japanese Linguistics Analyzer Agent.
 * Produces accurate readings, furigana tokens, Han-Viet, Tokyo pitch accent index,
 * daily-life examples, Kanji breakdown, related words, and a vivid SVG visualScene spec.
 */
export async function analyzeJapaneseInput(
  inputText: string,
  preferredLevel: JlptLevel = 'N4'
): Promise<JpAnalyzeResult> {
  const cleaned = (inputText || '').trim().slice(0, 120);
  if (!cleaned) {
    throw new Error('Vui lòng nhập từ vựng tiếng Nhật hoặc nghĩa tiếng Việt.');
  }

  const schema = {
    type: 'object',
    properties: {
      word: { type: 'string' },
      reading: { type: 'string' },
      romaji: { type: 'string' },
      meaning: { type: 'string' },
      hanViet: { type: 'string' },
      jlptLevel: { type: 'string', enum: ['N5', 'N4', 'N3', 'N2'] },
      partOfSpeech: { type: 'string' },
      category: { type: 'string' },
      pitchPattern: { type: 'integer' },
      tokens: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            surface: { type: 'string' },
            reading: { type: 'string' },
          },
          required: ['surface'],
        },
      },
      kanjiBreakdown: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            character: { type: 'string' },
            hanViet: { type: 'string' },
            meaning: { type: 'string' },
            onyomi: { type: 'array', items: { type: 'string' } },
            kunyomi: { type: 'array', items: { type: 'string' } },
            radicals: { type: 'string' },
            strokeCount: { type: 'integer' },
            mnemonic: { type: 'string' },
            compounds: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  word: { type: 'string' },
                  reading: { type: 'string' },
                  meaning: { type: 'string' },
                },
                required: ['word', 'reading', 'meaning'],
              },
            },
          },
          required: ['character', 'hanViet', 'meaning', 'onyomi', 'kunyomi', 'radicals', 'strokeCount', 'mnemonic', 'compounds'],
        },
      },
      examples: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            japanese: { type: 'string' },
            romaji: { type: 'string' },
            vietnamese: { type: 'string' },
            context: { type: 'string' },
            tokens: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  surface: { type: 'string' },
                  reading: { type: 'string' },
                },
                required: ['surface'],
              },
            },
          },
          required: ['japanese', 'romaji', 'vietnamese', 'context'],
        },
      },
      mnemonicStory: { type: 'string' },
      relatedWords: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            word: { type: 'string' },
            reading: { type: 'string' },
            meaning: { type: 'string' },
            relationType: {
              type: 'string',
              enum: ['shared_kanji', 'shared_hanviet', 'synonym', 'antonym', 'topic_cluster', 'transitivity_pair', 'collocation'],
            },
            label: { type: 'string' },
          },
          required: ['word', 'reading', 'meaning', 'relationType', 'label'],
        },
      },
      visualScene: {
        type: 'object',
        properties: {
          motif: { type: 'string', enum: VALID_MOTIFS },
          bgFrom: { type: 'string' },
          bgTo: { type: 'string' },
          accent: { type: 'string' },
          ink: { type: 'string' },
          setting: { type: 'string' },
          mood: { type: 'string' },
          elements: { type: 'array', items: { type: 'string' } },
          captionVi: { type: 'string' },
          hanVietVisualCue: { type: 'string' },
        },
        required: ['motif', 'bgFrom', 'bgTo', 'accent', 'ink', 'setting', 'mood', 'elements', 'captionVi'],
      },
    },
    required: [
      'word', 'reading', 'romaji', 'meaning', 'hanViet', 'jlptLevel',
      'partOfSpeech', 'category', 'pitchPattern', 'tokens',
      'kanjiBreakdown', 'examples', 'mnemonicStory', 'relatedWords', 'visualScene',
    ],
  };

  const systemInstruction = `Bạn là giáo sư ngôn ngữ học tiếng Nhật chuyên đào tạo JLPT N5–N2 cho người Việt Nam.
Phân tích chính xác từ vựng hoặc cụm từ đầu vào (có thể là tiếng Nhật có/không có Kanji, Hiragana, Romaji, hoặc nghĩa tiếng Việt).
Yêu cầu:
- reading: Hiragana chuẩn Tokyo.
- pitchPattern: số nguyên chỉ vị trí hạ giọng Tokyo pitch accent (0 = Heiban ngang bằng, 1 = Atamadaka cao đầu, 2..n-1 = Nakadaka, n = Odaka).
- hanViet: âm Hán-Việt in hoa (nếu thuần Nhật/Katakana thì ghi rõ "Từ thuần Nhật" hoặc "Từ ngoại lai").
- tokens: tách surface/reading để hiển thị furigana <ruby>; CHỈ gán reading cho phần Kanji.
- examples: 2 ví dụ đời sống tự nhiên, dễ hiểu ở Nhật Bản (ưu tiên giao tiếp thực tế), kèm bản dịch tiếng Việt tự nhiên và tokens furigana.
- mnemonicStory: mẹo ghi nhớ sinh động dựa trên chữ Hán, âm Hán-Việt và hình ảnh thực tế.
- visualScene: thiết kế cảnh minh họa postcard Nhật Bản dịu mắt (dùng mã màu hex hài hòa, bgFrom/bgTo sáng sạch để chữ tối dễ đọc, captionVi ngắn gọn giàu hình ảnh).
- relatedWords: 2–3 từ liên kết hữu ích (chung Kanji, cặp tự/tha động từ, đồng/trái nghĩa, cụm collocation).
Trả về JSON đúng schema.`;

  const raw = await callHeliumJson<any>(
    systemInstruction,
    `Từ cần phân tích: "${cleaned}". Trình độ mục tiêu tham khảo: ${preferredLevel}.`,
    schema
  );

  const word = String(raw.word || cleaned).trim();
  const reading = toHiraganaReading(String(raw.reading || word).trim());
  const jlptLevel = normalizeJlpt(raw.jlptLevel, preferredLevel);
  const meaning = String(raw.meaning || '').trim();
  const category = String(raw.category || 'Đời sống hằng ngày').trim();
  const hanViet = String(raw.hanViet || '').trim();

  const fallbackScene = buildDeterministicVisualScene(word, meaning, category, jlptLevel, hanViet);
  const rawScene = raw.visualScene || {};
  const motif: JpVisualMotif = VALID_MOTIFS.includes(rawScene.motif) ? rawScene.motif : fallbackScene.motif;

  const kanjiChars = extractKanjiCharacters(word);
  const kanjiBreakdown = Array.isArray(raw.kanjiBreakdown) && raw.kanjiBreakdown.length > 0
    ? raw.kanjiBreakdown.slice(0, 6).map((k: any) => ({
        character: String(k.character || '').slice(0, 2),
        hanViet: String(k.hanViet || '').slice(0, 40),
        meaning: String(k.meaning || '').slice(0, 180),
        onyomi: Array.isArray(k.onyomi) ? k.onyomi.slice(0, 6).map(String) : [],
        kunyomi: Array.isArray(k.kunyomi) ? k.kunyomi.slice(0, 6).map(String) : [],
        radicals: String(k.radicals || '').slice(0, 80),
        strokeCount: Math.max(1, Math.min(40, Number(k.strokeCount) || 6)),
        mnemonic: String(k.mnemonic || '').slice(0, 600),
        compounds: Array.isArray(k.compounds)
          ? k.compounds.slice(0, 4).map((c: any) => ({
              word: String(c.word || ''),
              reading: String(c.reading || ''),
              meaning: String(c.meaning || ''),
            }))
          : [],
      })).filter((k: any) => k.character.length > 0)
    : kanjiChars.map((ch) => ({
        character: ch,
        hanViet: hanViet || '',
        meaning,
        onyomi: [],
        kunyomi: [],
        radicals: ch,
        strokeCount: 8,
        mnemonic: `Liên kết chữ ${ch} qua từ "${word}" (${meaning}).`,
        compounds: [{ word, reading, meaning }],
      }));

  return {
    word,
    reading,
    romaji: String(raw.romaji || toRomajiReading(reading)).trim(),
    meaning,
    hanViet,
    jlptLevel,
    partOfSpeech: String(raw.partOfSpeech || 'Danh từ').trim(),
    category,
    pitchPattern: Number.isFinite(Number(raw.pitchPattern)) ? Math.max(0, Math.round(Number(raw.pitchPattern))) : 0,
    tokens: Array.isArray(raw.tokens) && raw.tokens.length > 0
      ? raw.tokens.slice(0, 24).map((t: any) => ({
          surface: String(t.surface || ''),
          ...(t.reading ? { reading: String(t.reading) } : {}),
        }))
      : [{ surface: word, reading: kanjiChars.length > 0 ? reading : undefined }],
    kanjiBreakdown,
    examples: Array.isArray(raw.examples)
      ? raw.examples.slice(0, 3).map((ex: any) => ({
          japanese: String(ex.japanese || ''),
          romaji: String(ex.romaji || ''),
          vietnamese: String(ex.vietnamese || ''),
          context: ex.context ? String(ex.context) : undefined,
          tokens: Array.isArray(ex.tokens)
            ? ex.tokens.slice(0, 32).map((t: any) => ({
                surface: String(t.surface || ''),
                ...(t.reading ? { reading: String(t.reading) } : {}),
              }))
            : undefined,
        }))
      : [],
    mnemonicStory: String(raw.mnemonicStory || '').trim(),
    relatedWords: Array.isArray(raw.relatedWords)
      ? raw.relatedWords.slice(0, 4).map((r: any) => ({
          word: String(r.word || ''),
          reading: String(r.reading || ''),
          meaning: String(r.meaning || ''),
          relationType: r.relationType || 'topic_cluster',
          label: String(r.label || 'Từ liên quan'),
        }))
      : [],
    visualScene: {
      motif,
      palette: {
        bgFrom: sanitizeHex(rawScene.bgFrom, fallbackScene.palette.bgFrom),
        bgTo: sanitizeHex(rawScene.bgTo, fallbackScene.palette.bgTo),
        accent: sanitizeHex(rawScene.accent, fallbackScene.palette.accent),
        ink: sanitizeHex(rawScene.ink, fallbackScene.palette.ink),
        surface: '#FFFFFF',
      },
      setting: String(rawScene.setting || fallbackScene.setting).slice(0, 100),
      mood: String(rawScene.mood || fallbackScene.mood).slice(0, 60),
      elements: Array.isArray(rawScene.elements) && rawScene.elements.length > 0
        ? rawScene.elements.slice(0, 4).map(String)
        : fallbackScene.elements,
      captionVi: String(rawScene.captionVi || fallbackScene.captionVi).slice(0, 220),
      hanVietVisualCue: rawScene.hanVietVisualCue
        ? String(rawScene.hanVietVisualCue).slice(0, 120)
        : fallbackScene.hanVietVisualCue,
    },
  };
}

/**
 * Self-Learning Memory & Vocabulary Linking Agent.
 * Generates Vietnamese Han-Viet mnemonic bridges, links to the learner's existing word bank,
 * recommends next high-leverage N5-N2 words, and gives an SM-2 study plan tip.
 */
export async function runMemoryLinkingAgent(payload: {
  targetWord: { word: string; reading: string; meaning: string; hanViet?: string; jlptLevel?: JlptLevel };
  existingVocab: Array<{ word: string; reading: string; meaning: string; hanViet?: string; jlptLevel?: string }>;
  weakWords?: string[];
}): Promise<JpMemoryAgentResult> {
  if (!payload?.targetWord?.word) {
    throw new Error('Thiếu từ vựng mục tiêu cho Agent ghi nhớ.');
  }

  const schema = {
    type: 'object',
    properties: {
      mnemonicStory: { type: 'string' },
      hanVietBridge: { type: 'string' },
      suggestedLinks: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            targetWord: { type: 'string' },
            relationType: {
              type: 'string',
              enum: ['shared_kanji', 'shared_hanviet', 'synonym', 'antonym', 'topic_cluster', 'transitivity_pair', 'collocation'],
            },
            label: { type: 'string' },
            strength: { type: 'number' },
            reasonVi: { type: 'string' },
          },
          required: ['targetWord', 'relationType', 'label', 'strength', 'reasonVi'],
        },
      },
      recommendedNextWords: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            word: { type: 'string' },
            reading: { type: 'string' },
            meaning: { type: 'string' },
            hanViet: { type: 'string' },
            jlptLevel: { type: 'string', enum: ['N5', 'N4', 'N3', 'N2'] },
            reasonVi: { type: 'string' },
          },
          required: ['word', 'reading', 'meaning', 'hanViet', 'jlptLevel', 'reasonVi'],
        },
      },
      studyPlanTip: { type: 'string' },
    },
    required: ['mnemonicStory', 'hanVietBridge', 'suggestedLinks', 'recommendedNextWords', 'studyPlanTip'],
  };

  const compactBank = (payload.existingVocab || [])
    .slice(0, 40)
    .map((w) => `${w.word}(${w.reading}, ${w.hanViet || '-'}, ${w.meaning}, ${w.jlptLevel || 'N5'})`)
    .join('; ');

  const systemInstruction = `Bạn là AI Agent Tự Học & Liên Kết Từ Vựng Tiếng Nhật (JLPT N5–N2) dành cho người Việt.
Nhiệm vụ:
1. Tạo câu chuyện ghi nhớ (mnemonicStory) thật sống động, dễ liên tưởng hình ảnh.
2. Tạo cầu nối Hán-Việt (hanVietBridge) giúp nhớ đồng thời cả đọc On'yomi lẫn nghĩa gốc.
3. Tìm liên kết ý nghĩa sâu sắc nhất giữa từ mục tiêu và danh sách từ ĐÃ CÓ trong kho của học viên (CHỈ chọn targetWord có thật trong kho đã cung cấp).
4. Đề xuất 3 từ mới tiếp theo nên học ngay để nhân đôi tốc độ ghi nhớ (chung Kanji / cặp tự-tha / collocation thực tế).
5. Đưa 1 lời khuyên ôn tập SM-2 cá nhân hóa dựa trên từ yếu (nếu có).
Trả về JSON đúng schema.`;

  const prompt = `Từ mục tiêu: ${payload.targetWord.word} (${payload.targetWord.reading}) — nghĩa: "${payload.targetWord.meaning}", Hán-Việt: "${payload.targetWord.hanViet || 'Chưa rõ'}", cấp độ: ${payload.targetWord.jlptLevel || 'N4'}.
Kho từ hiện có của học viên: ${compactBank || 'Chưa có từ khác'}.
Các từ học viên hay quên gần đây: ${(payload.weakWords || []).slice(0, 10).join(', ') || 'Chưa có'}.`;

  return callHeliumJson<JpMemoryAgentResult>(systemInstruction, prompt, schema);
}

/**
 * Grammar Review & Adaptive Drill Agent for JLPT N5–N2.
 * Mode 'review': evaluates learner Japanese sentence for particle, conjugation, register, and naturalness.
 * Mode 'drill': generates a tailored fill-blank / error-fix / translation exercise.
 */
export async function runGrammarReviewAgent(payload: {
  mode: 'review' | 'drill';
  sentence?: string;
  grammarPattern?: string;
  jlptLevel?: JlptLevel;
  recentMistakes?: string[];
}): Promise<JpGrammarReviewResult | JpGrammarDrill> {
  const jlptLevel = normalizeJlpt(payload?.jlptLevel, 'N4');

  if (payload?.mode === 'drill') {
    const drillSchema = {
      type: 'object',
      properties: {
        questionVi: { type: 'string' },
        promptJapanese: { type: 'string' },
        type: { type: 'string', enum: ['fill_blank', 'error_fix', 'translation'] },
        options: { type: 'array', items: { type: 'string' } },
        answer: { type: 'string' },
        answerReading: { type: 'string' },
        explanationVi: { type: 'string' },
        grammarPattern: { type: 'string' },
        jlptLevel: { type: 'string', enum: ['N5', 'N4', 'N3', 'N2'] },
      },
      required: ['questionVi', 'promptJapanese', 'type', 'options', 'answer', 'explanationVi', 'grammarPattern', 'jlptLevel'],
    };

    const sys = `Bạn là giáo viên luyện ngữ pháp JLPT N5–N2 chuyên sâu cho người Việt.
Tạo đúng 1 câu bài tập ngữ pháp thực tế, đời sống Nhật Bản, sắc nét và không mơ hồ.
Nếu có lỗi sai gần đây của học viên, hãy thiết kế bài tập đánh trúng điểm yếu đó.
Có 4 lựa chọn (options) hợp lý và đúng 1 đáp án chính xác khớp nguyên văn với một phần tử trong options.
Trả về JSON đúng schema.`;

    const prompt = `Cấp độ: ${jlptLevel}. Mẫu ngữ pháp trọng tâm: ${payload.grammarPattern || 'Tự chọn trọng điểm JLPT ' + jlptLevel}. Lỗi học viên từng gặp: ${(payload.recentMistakes || []).slice(0, 8).join('; ') || 'Chưa có'}.`;
    return callHeliumJson<JpGrammarDrill>(sys, prompt, drillSchema);
  }

  const sentence = String(payload?.sentence || '').trim().slice(0, 600);
  if (!sentence) {
    throw new Error('Vui lòng nhập câu tiếng Nhật cần Agent review ngữ pháp.');
  }

  const reviewSchema = {
    type: 'object',
    properties: {
      score: { type: 'integer' },
      isNatural: { type: 'boolean' },
      register: { type: 'string', enum: ['casual', 'polite', 'keigo', 'written'] },
      correctedSentence: { type: 'string' },
      correctedTokens: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            surface: { type: 'string' },
            reading: { type: 'string' },
          },
          required: ['surface'],
        },
      },
      naturalAlternative: { type: 'string' },
      particleIssues: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            original: { type: 'string' },
            suggestion: { type: 'string' },
            type: { type: 'string', enum: ['particle', 'conjugation', 'register', 'vocabulary', 'word_order'] },
            explanationVi: { type: 'string' },
          },
          required: ['original', 'suggestion', 'type', 'explanationVi'],
        },
      },
      conjugationIssues: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            original: { type: 'string' },
            suggestion: { type: 'string' },
            type: { type: 'string', enum: ['particle', 'conjugation', 'register', 'vocabulary', 'word_order'] },
            explanationVi: { type: 'string' },
          },
          required: ['original', 'suggestion', 'type', 'explanationVi'],
        },
      },
      explanationVi: { type: 'string' },
      studyTipVi: { type: 'string' },
    },
    required: [
      'score', 'isNatural', 'register', 'correctedSentence', 'correctedTokens',
      'naturalAlternative', 'particleIssues', 'conjugationIssues', 'explanationVi', 'studyTipVi',
    ],
  };

  const sys = `Bạn là Giám khảo chấm ngữ pháp tiếng Nhật (JLPT N5–N2) và chuyên gia sửa lỗi tự nhiên như người bản xứ.
Hãy kiểm tra cực kỳ tỉ mỉ câu tiếng Nhật của học viên:
1. Trợ từ (は / が / に / で / を / へ / と / から / まで / の).
2. Chia động từ & tính từ (thể て, た, ない, tự/tha động từ, kính ngữ).
3. Văn phong (casual thân mật, polite lịch sự です/ます, keigo kính ngữ, written văn viết).
4. Đưa câu sửa chuẩn xác (correctedSentence) kèm tokens furigana (CHỈ gán reading cho phần Kanji) và 1 cách nói tự nhiên hơn của người Nhật (naturalAlternative).
5. Chấm điểm 0–100 công tâm. Nếu câu đã chuẩn và tự nhiên, giữ nguyên correctedSentence, để mảng lỗi rỗng và khen ngợi rõ ràng.
Giải thích bằng tiếng Việt ngắn gọn, dễ hiểu. Trả về JSON đúng schema.`;

  const prompt = `Câu của học viên: "${sentence}".
Trình độ: ${jlptLevel}.
Mẫu ngữ pháp đang luyện (nếu có): "${payload.grammarPattern || 'Tự do'}".`;

  const result = await callHeliumJson<JpGrammarReviewResult>(sys, prompt, reviewSchema);
  return {
    ...result,
    score: Math.max(0, Math.min(100, Math.round(Number(result.score) || 0))),
  };
}
