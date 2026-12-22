import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Brain,
  CalendarDays,
  Database,
  Loader2,
  Network,
  PenTool,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  JlptLevel,
  JpAnalyzeResult,
  JpGrammarLesson,
  JpGrammarReview,
  JpKanji,
  JpMemoryAgentResult,
  JpTab,
  JpVocabulary,
  JpWordLink,
} from '../../types/japanese';
import {
  JP_HERO_IMAGE,
  JP_THEME_IMAGES,
} from '../../data/japaneseStarterData';
import {
  bulkSaveJapaneseVocab,
  createDefaultMemory,
  deleteJapaneseVocab,
  discoverWordLinks,
  loadJapaneseWorkspace,
  saveJapaneseGrammar,
  saveJapaneseKanji,
  saveJapaneseLinks,
  saveJapaneseMemory,
  saveJapaneseReview,
  saveJapaneseVocab,
  seedJapaneseStarterCurriculum,
  type JapaneseWorkspaceData,
} from '../../lib/japaneseDb';
import {
  buildPitchContour,
  convertRomajiToKana,
  extractKanjiCharacters,
  toRomajiReading,
} from '../../lib/japaneseLinguistics';
import {
  calculateNextSm2Review,
  computeRetentionStats,
  getDueWords,
  type Sm2Quality,
} from '../../lib/japaneseSrs';
import { speakJapanese } from '../../lib/japaneseTts';
import { FuriganaText } from './FuriganaText';
import { PitchAccentChart } from './PitchAccentChart';
import { WordVisualCard } from './WordVisualCard';
import { KanjiCanvas } from './KanjiCanvas';
import { VocabMemoryGraph } from './VocabMemoryGraph';
import { JapaneseGrammarAgentPanel } from './JapaneseGrammarAgentPanel';
import { N5TwentyDayChallenge } from './N5TwentyDayChallenge';

interface JapaneseStudioProps {
  user: User;
}

const LEVELS: Array<JlptLevel | 'ALL'> = ['ALL', 'N5', 'N4', 'N3', 'N2'];

const TABS: Array<{ id: JpTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Tổng quan & Nạp từ', icon: Sparkles },
  { id: 'n5_20days', label: '20 ngày chinh phục N5', icon: CalendarDays },
  { id: 'vocabulary', label: 'Từ vựng & SM-2', icon: Brain },
  { id: 'graph', label: 'Mạng liên kết (Agent)', icon: Network },
  { id: 'kanji', label: 'Hán tự & Luyện viết', icon: PenTool },
  { id: 'grammar', label: 'Ngữ pháp & Review', icon: BookOpen },
];

export const JapaneseStudio: React.FC<JapaneseStudioProps> = ({ user }) => {
  const [data, setData] = useState<JapaneseWorkspaceData>({
    vocab: [],
    kanji: [],
    grammar: [],
    links: [],
    reviews: [],
    memory: createDefaultMemory(user.uid),
    storageMode: 'firestore',
  });
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<JpTab>('overview');
  const [selectedLevel, setSelectedLevel] = useState<JlptLevel | 'ALL'>('ALL');
  const [showFurigana, setShowFurigana] = useState(true);
  const [showRomaji, setShowRomaji] = useState(false);

  // Add-word AI form state
  const [newWordInput, setNewWordInput] = useState('');
  const [preferredLevel, setPreferredLevel] = useState<JlptLevel>('N4');
  const [imeAddMode, setImeAddMode] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // SM-2 Review card flip state
  const [showAnswer, setShowAnswer] = useState(false);
  const [expandedWordId, setExpandedWordId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const loaded = await loadJapaneseWorkspace(user.uid);
    setData(loaded);
    setLoading(false);
  }, [user.uid]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredVocab = useMemo(
    () => (selectedLevel === 'ALL' ? data.vocab : data.vocab.filter((v) => v.jlptLevel === selectedLevel)),
    [data.vocab, selectedLevel]
  );

  const filteredKanji = useMemo(
    () => (selectedLevel === 'ALL' ? data.kanji : data.kanji.filter((k) => k.jlptLevel === selectedLevel)),
    [data.kanji, selectedLevel]
  );

  const retentionStats = useMemo(() => computeRetentionStats(filteredVocab), [filteredVocab]);
  const dueQueue = useMemo(() => getDueWords(filteredVocab), [filteredVocab]);
  const currentDueCard = dueQueue[0] || null;

  const handleSeedStarter = async () => {
    setSeeding(true);
    setStatusMessage(null);
    try {
      const seeded = await seedJapaneseStarterCurriculum(user.uid);
      setData((prev) => ({
        ...prev,
        vocab: seeded.vocab,
        kanji: seeded.kanji,
        grammar: seeded.grammar,
        links: seeded.links,
        storageMode: seeded.storageMode,
      }));
      setStatusMessage({
        type: 'ok',
        text: `Đã nạp bộ chuẩn N5–N2 gồm ${seeded.vocab.length} từ vựng, ${seeded.kanji.length} Hán tự, ${seeded.grammar.length} ngữ pháp và ${seeded.links.length} liên kết tự động.`,
      });
    } catch (err: any) {
      setStatusMessage({ type: 'err', text: err?.message || 'Không thể nạp bộ mẫu lúc này.' });
    } finally {
      setSeeding(false);
    }
  };

  const addAndAnalyzeWord = async (rawText: string, lvl: JlptLevel) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    setAnalyzing(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/japanese/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed, preferredLevel: lvl }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Không thể phân tích từ vựng.');
      const analyzed = payload as JpAnalyzeResult;
      const now = new Date().toISOString();
      const newId = `jpv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

      const vocabItem: JpVocabulary = {
        id: newId,
        userId: user.uid,
        word: analyzed.word,
        reading: analyzed.reading,
        romaji: analyzed.romaji || toRomajiReading(analyzed.reading),
        meaning: analyzed.meaning,
        hanViet: analyzed.hanViet,
        jlptLevel: analyzed.jlptLevel,
        partOfSpeech: analyzed.partOfSpeech,
        category: analyzed.category,
        pitchAccent: buildPitchContour(analyzed.reading, analyzed.pitchPattern),
        tokens: analyzed.tokens,
        kanjiList: extractKanjiCharacters(analyzed.word),
        examples: analyzed.examples,
        mnemonicStory: analyzed.mnemonicStory,
        visualScene: analyzed.visualScene,
        interval: 0,
        easeFactor: 2.5,
        repetitions: 0,
        lapses: 0,
        nextReviewAt: now,
        masteryLevel: 0,
        createdAt: now,
        updatedAt: now,
      };

      // Auto-link with existing vocabulary
      const autoLinks = discoverWordLinks(vocabItem, data.vocab, user.uid);
      const storageMode = await saveJapaneseVocab(vocabItem);
      if (autoLinks.length > 0) await saveJapaneseLinks(user.uid, autoLinks);

      // Save newly discovered Kanji cards automatically
      const newKanjiCards: JpKanji[] = [];
      for (const kb of analyzed.kanjiBreakdown || []) {
        if (!data.kanji.some((k) => k.character === kb.character)) {
          const kanjiDoc: JpKanji = {
            id: `jpk_${analyzed.jlptLevel.toLowerCase()}_${kb.character.codePointAt(0)}_${user.uid.slice(0, 6)}`,
            userId: user.uid,
            character: kb.character,
            hanViet: kb.hanViet,
            meaning: kb.meaning,
            onyomi: kb.onyomi,
            kunyomi: kb.kunyomi,
            radicals: kb.radicals,
            strokeCount: kb.strokeCount,
            jlptLevel: analyzed.jlptLevel,
            mnemonic: kb.mnemonic,
            compounds: kb.compounds,
            masteryLevel: 0,
            createdAt: now,
            updatedAt: now,
          };
          newKanjiCards.push(kanjiDoc);
          await saveJapaneseKanji(kanjiDoc);
        }
      }

      setData((prev) => ({
        ...prev,
        vocab: [vocabItem, ...prev.vocab],
        kanji: [...newKanjiCards, ...prev.kanji],
        links: [...autoLinks, ...prev.links],
        storageMode,
      }));
      setNewWordInput('');
      setExpandedWordId(newId);
      setStatusMessage({
        type: 'ok',
        text: `Đã nạp "${vocabItem.word}" (${vocabItem.reading}) kèm minh họa, ${newKanjiCards.length} Hán tự mới và ${autoLinks.length} liên kết tự động!`,
      });
    } catch (err: any) {
      setStatusMessage({ type: 'err', text: err?.message || 'Lỗi khi nạp từ bằng AI.' });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSm2Grade = async (word: JpVocabulary, quality: Sm2Quality) => {
    const outcome = calculateNextSm2Review(word, quality);
    const updated: JpVocabulary = {
      ...word,
      ...outcome,
      updatedAt: new Date().toISOString(),
    };
    await saveJapaneseVocab(updated);

    const today = new Date().toISOString().slice(0, 10);
    const nextMemory = {
      ...data.memory,
      lastStudyDate: today,
      dailyReviewCount: data.memory.lastStudyDate === today ? data.memory.dailyReviewCount + 1 : 1,
      totalReviews: data.memory.totalReviews + 1,
      masteredCount: data.vocab.filter((v) => (v.id === updated.id ? updated.masteryLevel : v.masteryLevel) >= 80).length,
      updatedAt: new Date().toISOString(),
    };
    await saveJapaneseMemory(nextMemory);

    setData((prev) => ({
      ...prev,
      vocab: prev.vocab.map((v) => (v.id === updated.id ? updated : v)),
      memory: nextMemory,
    }));
    setShowAnswer(false);
  };

  const handleDeleteWord = async (vocabId: string) => {
    await deleteJapaneseVocab(user.uid, vocabId);
    setData((prev) => ({
      ...prev,
      vocab: prev.vocab.filter((v) => v.id !== vocabId),
      links: prev.links.filter((l) => l.sourceWordId !== vocabId && l.targetWordId !== vocabId),
    }));
  };

  const handleUpdateWordImageKey = async (word: JpVocabulary, newKey: string | undefined) => {
    const updated: JpVocabulary = {
      ...word,
      imageKey: newKey,
      updatedAt: new Date().toISOString(),
    };
    await saveJapaneseVocab(updated);
    setData((prev) => ({
      ...prev,
      vocab: prev.vocab.map((v) => (v.id === word.id ? updated : v)),
    }));
  };

  const handleRunMemoryAgent = async (target: JpVocabulary): Promise<JpMemoryAgentResult | null> => {
    const weakWords = data.vocab
      .filter((v) => v.lapses > 0 || v.masteryLevel < 40)
      .slice(0, 8)
      .map((v) => v.word);

    const res = await fetch('/api/japanese/memory-agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetWord: {
          word: target.word,
          reading: target.reading,
          meaning: target.meaning,
          hanViet: target.hanViet,
          jlptLevel: target.jlptLevel,
        },
        existingVocab: data.vocab
          .filter((v) => v.id !== target.id)
          .slice(0, 35)
          .map((v) => ({
            word: v.word,
            reading: v.reading,
            meaning: v.meaning,
            hanViet: v.hanViet,
            jlptLevel: v.jlptLevel,
          })),
        weakWords,
      }),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Agent ghi nhớ gặp lỗi.');
    const result = payload as JpMemoryAgentResult;

    // Persist any verified suggested links pointing to real existing words
    const now = new Date().toISOString();
    const newLinks: JpWordLink[] = [];
    for (const s of result.suggestedLinks || []) {
      const matched = data.vocab.find((v) => v.word === s.targetWord && v.id !== target.id);
      if (!matched) continue;
      const alreadyExists = data.links.some(
        (l) =>
          (l.sourceWordId === target.id && l.targetWordId === matched.id) ||
          (l.sourceWordId === matched.id && l.targetWordId === target.id)
      );
      if (!alreadyExists) {
        newLinks.push({
          id: `link_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
          userId: user.uid,
          sourceWordId: target.id,
          targetWordId: matched.id,
          sourceWord: target.word,
          targetWord: matched.word,
          relationType: s.relationType,
          label: s.label.slice(0, 140),
          strength: Math.max(0.2, Math.min(1, Number(s.strength) || 0.7)),
          createdAt: now,
        });
      }
    }
    if (newLinks.length > 0) {
      await saveJapaneseLinks(user.uid, newLinks);
      setData((prev) => ({ ...prev, links: [...newLinks, ...prev.links] }));
    }

    return result;
  };

  const handleToggleGrammarLesson = async (lesson: JpGrammarLesson) => {
    const updated: JpGrammarLesson = {
      ...lesson,
      isCompleted: !lesson.isCompleted,
      updatedAt: new Date().toISOString(),
    };
    await saveJapaneseGrammar(updated);
    setData((prev) => ({
      ...prev,
      grammar: prev.grammar.map((g) => (g.id === updated.id ? updated : g)),
    }));
  };

  const handleSaveGrammarReview = async (review: JpGrammarReview) => {
    await saveJapaneseReview(review);
    setData((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }));
  };

  const handleBulkImportN5 = async (words: JpVocabulary[]) => {
    const res = await bulkSaveJapaneseVocab(user.uid, words);
    setData((prev) => {
      const map = new Map<string, JpVocabulary>();
      for (const w of prev.vocab) map.set(w.id, w);
      for (const w of words) map.set(w.id, w);
      return {
        ...prev,
        vocab: Array.from(map.values()),
        storageMode: res.storageMode,
      };
    });
    return res;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-700" />
        <p className="text-sm">Đang tải cơ sở dữ liệu tiếng Nhật...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-10">
      {/* Subtle Storage Notice */}
      {data.syncWarning && (
        <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{data.syncWarning}</span>
        </div>
      )}

      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[190px] flex items-end">
        <img
          src={JP_HERO_IMAGE}
          alt="Không gian học tiếng Nhật tại Tokyo"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/35" />
        <div className="relative z-10 w-full p-6 md:p-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-indigo-200 uppercase">
              Cơ sở dữ liệu tiếng Nhật độc lập · JLPT N5 — N2
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Japanese Study Studio &amp; AI Agents
            </h2>
            <p className="text-sm text-slate-200">
              Furigana, trọng âm Tokyo, Hán-Việt, SM-2 tự ghi nhớ, mạng liên kết từ vựng và Agent sửa ngữ pháp.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveSubTab('n5_20days')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              20 ngày chinh phục N5 (694 từ)
            </button>
            <button
              type="button"
              onClick={handleSeedStarter}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold shadow-sm transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5 text-indigo-700" />}
              {data.vocab.length === 0 ? 'Nạp bộ mẫu N5–N2' : 'Khôi phục bộ mẫu N5–N2'}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs + JLPT Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeSubTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-indigo-700 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  selectedLevel === lvl
                    ? 'bg-white text-indigo-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl === 'ALL' ? 'Tất cả' : lvl}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showFurigana}
              onChange={(e) => setShowFurigana(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            Furigana
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showRomaji}
              onChange={(e) => setShowRomaji(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            Romaji
          </label>
        </div>
      </div>

      {/* Feedback Message */}
      {statusMessage && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-medium border ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* ==================== TAB: OVERVIEW & ADD WORD ==================== */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* Compact Typographic Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Tổng từ vựng</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{retentionStats.total}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {data.links.length} liên kết tự động
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Cần ôn hôm nay (SM-2)</p>
              <p className="text-2xl font-bold text-orange-700 tabular-nums mt-1">{retentionStats.dueCount}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {retentionStats.masteredCount} từ đã thuộc vững
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Hán tự đang học</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{filteredKanji.length}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Kèm On/Kun &amp; luyện viết</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500">Ngữ pháp N5–N2</p>
              <p className="text-2xl font-bold text-indigo-800 tabular-nums mt-1">
                {data.grammar.filter((g) => g.isCompleted).length}/{data.grammar.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {data.reviews.length} câu đã Agent review
              </p>
            </div>
          </div>

          {/* Add New Vocabulary with AI Analysis & Illustration */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-700" />
                  Nạp từ vựng mới bằng AI &amp; tạo minh họa sinh động
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Nhập Kanji, Hiragana, Romaji hoặc nghĩa tiếng Việt. AI sẽ tách âm đọc, trọng âm Tokyo, Hán-Việt, ví dụ đời sống, liên kết kho từ và vẽ thẻ minh họa Postcard Nhật Bản.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImeAddMode((p) => !p)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                  imeAddMode
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Gõ Romaji→かな: {imeAddMode ? 'Bật' : 'Tắt'}
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addAndAnalyzeWord(newWordInput, preferredLevel);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={newWordInput}
                onChange={(e) =>
                  setNewWordInput(imeAddMode ? convertRomajiToKana(e.target.value, 'hiragana') : e.target.value)
                }
                placeholder="Ví dụ: 約束, のりかえる, yume, hoặc 'thay đổi'..."
                className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <select
                value={preferredLevel}
                onChange={(e) => setPreferredLevel(e.target.value as JlptLevel)}
                className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-700 bg-white"
              >
                <option value="N5">N5</option>
                <option value="N4">N4</option>
                <option value="N3">N3</option>
                <option value="N2">N2</option>
              </select>
              <button
                type="submit"
                disabled={analyzing || !newWordInput.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Phân tích &amp; Nạp từ
              </button>
            </form>
          </div>

          {/* 4-Level Illustrated Showcase Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {([
              { level: 'N5' as JlptLevel, title: 'Đời sống hằng ngày', desc: 'Giao tiếp, ăn uống, gia đình' },
              { level: 'N4' as JlptLevel, title: 'Di chuyển & Đô thị', desc: 'Tàu điện, mua sắm, tự/tha' },
              { level: 'N3' as JlptLevel, title: 'Công sở & Xã hội', desc: 'Hội họp, diễn đạt sắc thái' },
              { level: 'N2' as JlptLevel, title: 'Văn hóa & Chuyên sâu', desc: 'Kính ngữ, học thuật, đọc hiểu' },
            ]).map((card) => {
              const count = data.vocab.filter((v) => v.jlptLevel === card.level).length;
              return (
                <button
                  key={card.level}
                  type="button"
                  onClick={() => {
                    setSelectedLevel(card.level);
                    setActiveSubTab('vocabulary');
                  }}
                  className="text-left rounded-xl overflow-hidden border border-slate-200 bg-white hover:border-indigo-400 hover:shadow-sm transition-all cursor-pointer group"
                >
                  <div className="h-32 overflow-hidden relative bg-slate-100">
                    <img
                      src={JP_THEME_IMAGES[card.level]}
                      alt={`Chủ đề tiếng Nhật ${card.level}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                    <span className="absolute bottom-2.5 left-3 text-white font-bold text-lg tracking-tight">
                      {card.level}
                    </span>
                    <span className="absolute bottom-3 right-3 text-xs font-medium text-white/90 tabular-nums">
                      {count} từ
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="text-sm font-semibold text-slate-900">{card.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{card.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB: 20-DAY N5 CHALLENGE ==================== */}
      {activeSubTab === 'n5_20days' && (
        <N5TwentyDayChallenge
          userId={user.uid}
          existingVocab={data.vocab}
          onImportWords={handleBulkImportN5}
        />
      )}

      {/* ==================== TAB: VOCABULARY & SM-2 ==================== */}
      {activeSubTab === 'vocabulary' && (
        <div className="space-y-6">
          {/* Active SM-2 Review Card */}
          {currentDueCard && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <WordVisualCard
                  word={currentDueCard.word}
                  reading={currentDueCard.reading}
                  meaning={currentDueCard.meaning}
                  jlptLevel={currentDueCard.jlptLevel}
                  scene={currentDueCard.visualScene}
                  imageUrl={currentDueCard.imageUrl}
                  imageKey={currentDueCard.imageKey}
                  allowUpload
                  onImageKeyChange={(key) => handleUpdateWordImageKey(currentDueCard, key)}
                />
              </div>
              <div className="md:col-span-7 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Phiên ôn SM-2 · Còn <strong className="tabular-nums text-orange-700">{dueQueue.length}</strong> thẻ đến hạn
                  </span>
                  <span className="tabular-nums">
                    Chu kỳ hiện tại: {currentDueCard.interval} ngày · Độ thành thạo {currentDueCard.masteryLevel}%
                  </span>
                </div>

                <div>
                  <FuriganaText
                    text={currentDueCard.word}
                    tokens={currentDueCard.tokens}
                    showFurigana={showFurigana}
                    showRomaji={showRomaji}
                    romaji={currentDueCard.romaji}
                    speakable
                    className="text-3xl font-bold text-slate-900"
                  />
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => speakJapanese(currentDueCard.word, { rate: 0.72 })}
                      className="text-xs text-indigo-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Nghe chậm 0.75x
                    </button>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs text-slate-500">{currentDueCard.partOfSpeech}</span>
                  </div>
                </div>

                {!showAnswer ? (
                  <button
                    type="button"
                    onClick={() => setShowAnswer(true)}
                    className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    Hiện nghĩa, Hán-Việt &amp; ví dụ
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-lg font-bold text-slate-900">{currentDueCard.meaning}</p>
                      <p className="text-xs text-indigo-800 font-medium mt-0.5">
                        Hán-Việt: {currentDueCard.hanViet || '—'} · {currentDueCard.category}
                      </p>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {currentDueCard.mnemonicStory}
                      </p>
                    </div>
                    <PitchAccentChart pitch={currentDueCard.pitchAccent} compact />
                    <div className="flex flex-wrap gap-2 pt-1">
                      {([
                        { q: 1 as Sm2Quality, label: 'Quên (10p)', cls: 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100' },
                        { q: 3 as Sm2Quality, label: 'Khó', cls: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100' },
                        { q: 4 as Sm2Quality, label: 'Tốt', cls: 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100' },
                        { q: 5 as Sm2Quality, label: 'Rất dễ', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100' },
                      ]).map((btn) => (
                        <button
                          key={btn.q}
                          type="button"
                          onClick={() => handleSm2Grade(currentDueCard, btn.q)}
                          className={`px-4 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${btn.cls}`}
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Illustrated Vocabulary Grid */}
          {filteredVocab.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              Chưa có từ vựng ở cấp độ này. Hãy nạp bộ mẫu N5–N2 hoặc thêm từ mới ở tab Tổng quan.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVocab.map((word) => {
                const isExpanded = expandedWordId === word.id;
                const linkCount = data.links.filter(
                  (l) => l.sourceWordId === word.id || l.targetWordId === word.id
                ).length;

                return (
                  <div
                    key={word.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                  >
                    <WordVisualCard
                      word={word.word}
                      reading={word.reading}
                      meaning={word.meaning}
                      jlptLevel={word.jlptLevel}
                      scene={word.visualScene}
                      imageUrl={word.imageUrl}
                      imageKey={word.imageKey}
                      compact
                      allowUpload
                      onImageKeyChange={(key) => handleUpdateWordImageKey(word, key)}
                    />
                    <div className="p-4 flex-1 flex flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <FuriganaText
                            text={word.word}
                            tokens={word.tokens}
                            showFurigana={showFurigana}
                            showRomaji={showRomaji}
                            romaji={word.romaji}
                            speakable
                            className="text-xl font-bold text-slate-900"
                          />
                          <p className="text-xs text-slate-500 mt-0.5">
                            {word.jlptLevel} · {word.hanViet || word.category}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteWord(word.id)}
                          title="Xóa từ khỏi kho tiếng Nhật"
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-sm font-medium text-slate-800">{word.meaning}</p>

                      {isExpanded && (
                        <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                          <PitchAccentChart pitch={word.pitchAccent} compact />
                          <p className="text-slate-600 leading-relaxed">{word.mnemonicStory}</p>
                          {word.examples.slice(0, 2).map((ex, idx) => (
                            <div key={idx} className="bg-slate-50 rounded-lg p-2.5 space-y-0.5">
                              <FuriganaText
                                text={ex.japanese}
                                tokens={ex.tokens}
                                showFurigana={showFurigana}
                                speakable
                                className="text-sm font-medium text-slate-900"
                              />
                              <p className="text-slate-600">{ex.vietnamese}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
                        <span className="tabular-nums">
                          Thành thạo {word.masteryLevel}% · {linkCount} liên kết
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedWordId(isExpanded ? null : word.id)}
                          className="font-semibold text-indigo-700 hover:underline cursor-pointer"
                        >
                          {isExpanded ? 'Thu gọn' : 'Chi tiết'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB: MEMORY & LINKING GRAPH AGENT ==================== */}
      {activeSubTab === 'graph' && (
        <VocabMemoryGraph
          vocab={filteredVocab}
          links={data.links}
          onRunAgent={handleRunMemoryAgent}
          onQuickAddWord={(wordText, lvl) => {
            setActiveSubTab('overview');
            addAndAnalyzeWord(wordText, lvl);
          }}
        />
      )}

      {/* ==================== TAB: KANJI & WRITING CANVAS ==================== */}
      {activeSubTab === 'kanji' && <KanjiCanvas kanjiList={filteredKanji} />}

      {/* ==================== TAB: GRAMMAR & REVIEW AGENT ==================== */}
      {activeSubTab === 'grammar' && (
        <JapaneseGrammarAgentPanel
          lessons={data.grammar}
          reviews={data.reviews}
          selectedLevel={selectedLevel}
          onToggleLessonComplete={handleToggleGrammarLesson}
          onSaveReview={handleSaveGrammarReview}
          userId={user.uid}
        />
      )}
    </div>
  );
};
