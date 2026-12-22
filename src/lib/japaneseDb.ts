import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  JpAgentMemory,
  JpGrammarLesson,
  JpGrammarReview,
  JpKanji,
  JpVocabulary,
  JpWordLink,
} from '../types/japanese';
import {
  buildStarterGrammar,
  buildStarterKanji,
  buildStarterVocabulary,
} from '../data/japaneseStarterData';
import { discoverWordLinks, rebuildAllLinks } from './japaneseLinker';

// Separate Firestore collection names completely isolated from English collections
export const JP_COLLECTIONS = {
  vocab: 'jp_vocabularies',
  kanji: 'jp_kanji',
  grammar: 'jp_grammar',
  links: 'jp_word_links',
  reviews: 'jp_grammar_reviews',
  memory: 'jp_agent_memory',
} as const;

export interface JapaneseWorkspaceData {
  vocab: JpVocabulary[];
  kanji: JpKanji[];
  grammar: JpGrammarLesson[];
  links: JpWordLink[];
  reviews: JpGrammarReview[];
  memory: JpAgentMemory;
  storageMode: 'firestore' | 'local';
  syncWarning?: string;
}

function lsKey(userId: string, name: string): string {
  return `engmaster_jp_v1:${userId}:${name}`;
}

function readLocal<T>(userId: string, name: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(lsKey(userId, name));
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(userId: string, name: string, value: T): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(lsKey(userId, name), JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function sanitizeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || `id_${Date.now().toString(36)}`;
}

function stripUndefined<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map((item) => stripUndefined(item)) as unknown as T;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (v !== undefined) out[k] = stripUndefined(v);
  }
  return out as T;
}

export function createDefaultMemory(userId: string): JpAgentMemory {
  return {
    userId,
    streakDays: 1,
    lastStudyDate: new Date().toISOString().slice(0, 10),
    dailyReviewCount: 0,
    totalReviews: 0,
    masteredCount: 0,
    weakGrammarTags: [],
    insights: ['Bắt đầu với bộ từ N5–N2 hoặc nạp từ mới để AI Agent tự liên kết chữ Hán và Hán-Việt.'],
    updatedAt: new Date().toISOString(),
  };
}

function isPermissionError(err: unknown): boolean {
  const msg = String((err as any)?.message || '').toLowerCase();
  const code = String((err as any)?.code || '').toLowerCase();
  return code.includes('permission-denied') || msg.includes('permission') || msg.includes('missing or insufficient');
}

function mergeById<T extends { id: string }>(primary: T[], secondary: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of secondary) map.set(item.id, item);
  for (const item of primary) map.set(item.id, item);
  return Array.from(map.values());
}

/**
 * Load all 6 isolated Japanese collections for the authenticated user.
 * Gracefully falls back to localStorage if Firestore rules haven't been published yet.
 */
export async function loadJapaneseWorkspace(userId: string): Promise<JapaneseWorkspaceData> {
  const localVocab = readLocal<JpVocabulary[]>(userId, 'vocab', []);
  const localKanji = readLocal<JpKanji[]>(userId, 'kanji', []);
  const localGrammar = readLocal<JpGrammarLesson[]>(userId, 'grammar', []);
  const localLinks = readLocal<JpWordLink[]>(userId, 'links', []);
  const localReviews = readLocal<JpGrammarReview[]>(userId, 'reviews', []);
  const localMemory = readLocal<JpAgentMemory>(userId, 'memory', createDefaultMemory(userId));

  try {
    const [vocabSnap, kanjiSnap, grammarSnap, linksSnap, reviewsSnap, memSnap] = await Promise.all([
      getDocs(query(collection(db, JP_COLLECTIONS.vocab), where('userId', '==', userId), limit(800))),
      getDocs(query(collection(db, JP_COLLECTIONS.kanji), where('userId', '==', userId), limit(120))),
      getDocs(query(collection(db, JP_COLLECTIONS.grammar), where('userId', '==', userId), limit(100))),
      getDocs(query(collection(db, JP_COLLECTIONS.links), where('userId', '==', userId), limit(300))),
      getDocs(query(collection(db, JP_COLLECTIONS.reviews), where('userId', '==', userId), limit(80))),
      getDoc(doc(db, JP_COLLECTIONS.memory, userId)),
    ]);

    const vocab = mergeById(
      vocabSnap.docs.map((d) => ({ ...(d.data() as JpVocabulary), id: d.id })),
      localVocab
    ).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    const kanji = mergeById(
      kanjiSnap.docs.map((d) => ({ ...(d.data() as JpKanji), id: d.id })),
      localKanji
    );

    const grammar = mergeById(
      grammarSnap.docs.map((d) => ({ ...(d.data() as JpGrammarLesson), id: d.id })),
      localGrammar
    );

    const links = mergeById(
      linksSnap.docs.map((d) => ({ ...(d.data() as JpWordLink), id: d.id })),
      localLinks
    );

    const reviews = mergeById(
      reviewsSnap.docs.map((d) => ({ ...(d.data() as JpGrammarReview), id: d.id })),
      localReviews
    ).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    const memory = memSnap.exists() ? (memSnap.data() as JpAgentMemory) : localMemory;

    // Cache locally for instant reads & resilience
    writeLocal(userId, 'vocab', vocab);
    writeLocal(userId, 'kanji', kanji);
    writeLocal(userId, 'grammar', grammar);
    writeLocal(userId, 'links', links);
    writeLocal(userId, 'reviews', reviews);
    writeLocal(userId, 'memory', memory);

    return {
      vocab,
      kanji,
      grammar,
      links,
      reviews,
      memory,
      storageMode: 'firestore',
    };
  } catch (err) {
    const perm = isPermissionError(err);
    return {
      vocab: localVocab,
      kanji: localKanji,
      grammar: localGrammar,
      links: localLinks,
      reviews: localReviews,
      memory: localMemory,
      storageMode: 'local',
      syncWarning: perm
        ? 'Firestore chưa mở quyền cho bộ sưu tập tiếng Nhật (hãy cập nhật firestore.rules trên Firebase Console). Dữ liệu đang được lưu an toàn trên trình duyệt.'
        : 'Đang dùng bộ nhớ cục bộ tạm thời do chưa kết nối được Firestore.',
    };
  }
}

export async function saveJapaneseVocab(vocab: JpVocabulary): Promise<'firestore' | 'local'> {
  const clean: JpVocabulary = stripUndefined({ ...vocab, id: sanitizeId(vocab.id) });
  const existing = readLocal<JpVocabulary[]>(clean.userId, 'vocab', []);
  const next = [clean, ...existing.filter((x) => x.id !== clean.id)];
  writeLocal(clean.userId, 'vocab', next);

  try {
    await setDoc(doc(db, JP_COLLECTIONS.vocab, clean.id), clean);
    return 'firestore';
  } catch (err) {
    if (!isPermissionError(err)) console.warn('[jpDb] saveJapaneseVocab fallback:', err);
    return 'local';
  }
}

export async function deleteJapaneseVocab(userId: string, vocabId: string): Promise<void> {
  const existing = readLocal<JpVocabulary[]>(userId, 'vocab', []);
  writeLocal(userId, 'vocab', existing.filter((x) => x.id !== vocabId));

  const links = readLocal<JpWordLink[]>(userId, 'links', []);
  const removedLinks = links.filter((l) => l.sourceWordId === vocabId || l.targetWordId === vocabId);
  writeLocal(userId, 'links', links.filter((l) => l.sourceWordId !== vocabId && l.targetWordId !== vocabId));

  try {
    await deleteDoc(doc(db, JP_COLLECTIONS.vocab, vocabId));
    await Promise.all(removedLinks.map((l) => deleteDoc(doc(db, JP_COLLECTIONS.links, l.id)).catch(() => {})));
  } catch {
    // Local already updated
  }
}

export async function saveJapaneseKanji(kanji: JpKanji): Promise<'firestore' | 'local'> {
  const clean: JpKanji = stripUndefined({ ...kanji, id: sanitizeId(kanji.id) });
  const existing = readLocal<JpKanji[]>(clean.userId, 'kanji', []);
  const next = [clean, ...existing.filter((x) => x.id !== clean.id && x.character !== clean.character)];
  writeLocal(clean.userId, 'kanji', next);

  try {
    await setDoc(doc(db, JP_COLLECTIONS.kanji, clean.id), clean);
    return 'firestore';
  } catch {
    return 'local';
  }
}

export async function saveJapaneseGrammar(lesson: JpGrammarLesson): Promise<'firestore' | 'local'> {
  const clean: JpGrammarLesson = stripUndefined({ ...lesson, id: sanitizeId(lesson.id) });
  const existing = readLocal<JpGrammarLesson[]>(clean.userId, 'grammar', []);
  const next = [clean, ...existing.filter((x) => x.id !== clean.id)];
  writeLocal(clean.userId, 'grammar', next);

  try {
    await setDoc(doc(db, JP_COLLECTIONS.grammar, clean.id), clean);
    return 'firestore';
  } catch {
    return 'local';
  }
}

export async function saveJapaneseLinks(userId: string, links: JpWordLink[]): Promise<'firestore' | 'local'> {
  if (links.length === 0) return 'firestore';
  const existing = readLocal<JpWordLink[]>(userId, 'links', []);
  const merged = mergeById(
    links.map((l) => stripUndefined({ ...l, id: sanitizeId(l.id) })),
    existing
  );
  writeLocal(userId, 'links', merged);

  try {
    await Promise.all(
      links.map((l) => {
        const clean = stripUndefined({ ...l, id: sanitizeId(l.id) });
        return setDoc(doc(db, JP_COLLECTIONS.links, clean.id), clean);
      })
    );
    return 'firestore';
  } catch {
    return 'local';
  }
}

export async function saveJapaneseReview(review: JpGrammarReview): Promise<'firestore' | 'local'> {
  const clean: JpGrammarReview = stripUndefined({ ...review, id: sanitizeId(review.id) });
  const existing = readLocal<JpGrammarReview[]>(clean.userId, 'reviews', []);
  writeLocal(clean.userId, 'reviews', [clean, ...existing].slice(0, 60));

  try {
    await setDoc(doc(db, JP_COLLECTIONS.reviews, clean.id), clean);
    return 'firestore';
  } catch {
    return 'local';
  }
}

export async function saveJapaneseMemory(memory: JpAgentMemory): Promise<'firestore' | 'local'> {
  const clean = stripUndefined({
    ...memory,
    updatedAt: new Date().toISOString(),
  });
  writeLocal(clean.userId, 'memory', clean);

  try {
    await setDoc(doc(db, JP_COLLECTIONS.memory, clean.userId), clean);
    return 'firestore';
  } catch {
    return 'local';
  }
}

/**
 * Seed curated JLPT N5-N2 starter curriculum explicitly requested by the user.
 * Automatically discovers and saves all Kanji, Han-Viet, transitivity, antonym, and topic links.
 */
export async function seedJapaneseStarterCurriculum(
  userId: string
): Promise<{
  vocab: JpVocabulary[];
  kanji: JpKanji[];
  grammar: JpGrammarLesson[];
  links: JpWordLink[];
  storageMode: 'firestore' | 'local';
}> {
  const starterVocab = buildStarterVocabulary(userId).map((v) => ({
    ...v,
    id: sanitizeId(`${v.id}_${userId.slice(0, 6)}`),
  }));
  const starterKanji = buildStarterKanji(userId).map((k) => ({
    ...k,
    id: sanitizeId(`${k.id}_${userId.slice(0, 6)}`),
  }));
  const starterGrammar = buildStarterGrammar(userId).map((g) => ({
    ...g,
    id: sanitizeId(`${g.id}_${userId.slice(0, 6)}`),
  }));
  const starterLinks = rebuildAllLinks(starterVocab, userId);

  writeLocal(userId, 'vocab', starterVocab);
  writeLocal(userId, 'kanji', starterKanji);
  writeLocal(userId, 'grammar', starterGrammar);
  writeLocal(userId, 'links', starterLinks);

  let storageMode: 'firestore' | 'local' = 'firestore';
  try {
    // Write small batches cleanly so Firestore stays snappy
    await Promise.all([
      ...starterVocab.map((v) => setDoc(doc(db, JP_COLLECTIONS.vocab, v.id), stripUndefined(v))),
      ...starterKanji.map((k) => setDoc(doc(db, JP_COLLECTIONS.kanji, k.id), stripUndefined(k))),
      ...starterGrammar.map((g) => setDoc(doc(db, JP_COLLECTIONS.grammar, g.id), stripUndefined(g))),
      ...starterLinks.map((l) => setDoc(doc(db, JP_COLLECTIONS.links, l.id), stripUndefined(l))),
    ]);
  } catch (err) {
    if (!isPermissionError(err)) console.warn('[jpDb] seed fallback:', err);
    storageMode = 'local';
  }

  return {
    vocab: starterVocab,
    kanji: starterKanji,
    grammar: starterGrammar,
    links: starterLinks,
    storageMode,
  };
}

export { discoverWordLinks };

/**
 * Bulk import/upsert Japanese vocabulary entries (e.g., 694 N5 PDF words)
 * using Firestore writeBatch chunks of 200 with automatic localStorage persistence.
 */
export async function bulkSaveJapaneseVocab(
  userId: string,
  items: JpVocabulary[]
): Promise<{ count: number; storageMode: 'firestore' | 'local' }> {
  if (items.length === 0) return { count: 0, storageMode: 'firestore' };
  const cleaned = items.map((v) => stripUndefined({ ...v, id: sanitizeId(v.id) }));
  const existing = readLocal<JpVocabulary[]>(userId, 'vocab', []);
  const merged = mergeById(cleaned, existing);
  writeLocal(userId, 'vocab', merged);

  let storageMode: 'firestore' | 'local' = 'firestore';
  try {
    const CHUNK = 200;
    for (let i = 0; i < cleaned.length; i += CHUNK) {
      const slice = cleaned.slice(i, i + CHUNK);
      const batch = writeBatch(db);
      for (const item of slice) {
        batch.set(doc(db, JP_COLLECTIONS.vocab, item.id), item);
      }
      await batch.commit();
    }
  } catch (err) {
    if (!isPermissionError(err)) console.warn('[jpDb] bulkSave fallback:', err);
    storageMode = 'local';
  }

  return { count: cleaned.length, storageMode };
}
