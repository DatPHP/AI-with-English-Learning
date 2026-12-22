import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  ExternalLink,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  ALL_N5_PDF_WORDS,
  N5_PDF_SOURCE_PATH,
  N5_ROADMAP_DAYS,
  N5_TOTAL_COUNTS,
  convertN5EntryToJpVocab,
  type N5PdfWord,
} from '../../data/n5pdf/n5Roadmap';
import { speakJapanese, stopJapaneseSpeech } from '../../lib/japaneseTts';
import type { JpVocabulary } from '../../types/japanese';

interface N5TwentyDayChallengeProps {
  userId: string;
  existingVocab: JpVocabulary[];
  onImportWords: (words: JpVocabulary[]) => Promise<{ count: number; storageMode: 'firestore' | 'local' }>;
}

interface N5ProgressState {
  masteredIds: string[];
  completedDays: number[];
  lastDay: number;
}

function progressStorageKey(userId: string): string {
  return `engmaster_n5_20days_v1:${userId}`;
}

function loadProgress(userId: string): N5ProgressState {
  try {
    const raw = window.localStorage.getItem(progressStorageKey(userId));
    if (!raw) return { masteredIds: [], completedDays: [], lastDay: 1 };
    const parsed = JSON.parse(raw) as Partial<N5ProgressState>;
    return {
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      completedDays: Array.isArray(parsed.completedDays) ? parsed.completedDays : [],
      lastDay: typeof parsed.lastDay === 'number' && parsed.lastDay >= 1 && parsed.lastDay <= 20 ? parsed.lastDay : 1,
    };
  } catch {
    return { masteredIds: [], completedDays: [], lastDay: 1 };
  }
}

function saveProgress(userId: string, state: N5ProgressState): void {
  try {
    window.localStorage.setItem(progressStorageKey(userId), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const N5TwentyDayChallenge: React.FC<N5TwentyDayChallengeProps> = ({
  userId,
  existingVocab,
  onImportWords,
}) => {
  const [progress, setProgress] = useState<N5ProgressState>(() => loadProgress(userId));
  const [selectedDay, setSelectedDay] = useState<number>(() => loadProgress(userId).lastDay);
  const [mode, setMode] = useState<'flashcard' | 'quiz' | 'list'>('flashcard');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [katakanaOnly, setKatakanaOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [shuffledOrder, setShuffledOrder] = useState(false);
  const [showReadingHint, setShowReadingHint] = useState(true);

  // Auto-play audio shadowing state
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const autoPlayRef = useRef(false);

  // DB import state
  const [importing, setImporting] = useState<'day' | 'all' | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    saveProgress(userId, progress);
  }, [userId, progress]);

  useEffect(() => {
    return () => {
      autoPlayRef.current = false;
      stopJapaneseSpeech();
    };
  }, []);

  const masteredSet = useMemo(() => new Set(progress.masteredIds), [progress.masteredIds]);
  const completedDaySet = useMemo(() => new Set(progress.completedDays), [progress.completedDays]);

  const activeDayPlan = N5_ROADMAP_DAYS.find((d) => d.day === selectedDay) || N5_ROADMAP_DAYS[0];

  const baseWords = useMemo(() => {
    let source: N5PdfWord[] = katakanaOnly
      ? ALL_N5_PDF_WORDS.filter((w) => w.isKatakana)
      : activeDayPlan.words;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      source = source.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.reading.toLowerCase().includes(q) ||
          w.romaji.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q)
      );
    }
    return source;
  }, [activeDayPlan, katakanaOnly, searchQuery]);

  const studyDeck = useMemo(
    () => (shuffledOrder ? shuffleArray(baseWords) : baseWords),
    [baseWords, shuffledOrder]
  );

  const safeIndex = Math.min(cardIndex, Math.max(0, studyDeck.length - 1));
  const currentCard = studyDeck[safeIndex] || null;

  const overallPercent = Math.round(
    (progress.masteredIds.length / Math.max(1, N5_TOTAL_COUNTS.total)) * 100
  );

  const syncedN5Count = useMemo(
    () => existingVocab.filter((v) => v.tags?.includes('n5_20_days')).length,
    [existingVocab]
  );

  const handleSelectDay = (day: number) => {
    autoPlayRef.current = false;
    setIsAutoPlaying(false);
    stopJapaneseSpeech();
    setKatakanaOnly(false);
    setSelectedDay(day);
    setCardIndex(0);
    setIsFlipped(false);
    setQuizIndex(0);
    setQuizAnswer(null);
    setQuizScore({ correct: 0, total: 0 });
    setProgress((prev) => ({ ...prev, lastDay: day }));
  };

  const toggleWordMastered = (word: N5PdfWord) => {
    setProgress((prev) => {
      const has = prev.masteredIds.includes(word.id);
      const nextMastered = has
        ? prev.masteredIds.filter((id) => id !== word.id)
        : [...prev.masteredIds, word.id];
      const dayWords = N5_ROADMAP_DAYS.find((d) => d.day === word.day)?.words || [];
      const dayDone = dayWords.length > 0 && dayWords.every((w) => nextMastered.includes(w.id));
      const nextDays = dayDone
        ? Array.from(new Set([...prev.completedDays, word.day]))
        : prev.completedDays.filter((d) => d !== word.day);
      return { ...prev, masteredIds: nextMastered, completedDays: nextDays };
    });
  };

  const markDayCompleted = (day: number) => {
    const dayWords = N5_ROADMAP_DAYS.find((d) => d.day === day)?.words || [];
    setProgress((prev) => ({
      ...prev,
      masteredIds: Array.from(new Set([...prev.masteredIds, ...dayWords.map((w) => w.id)])),
      completedDays: Array.from(new Set([...prev.completedDays, day])),
    }));
    setNotice({ type: 'ok', text: `Chúc mừng! Bạn đã hoàn thành Ngày ${day}/20 (${dayWords.length} từ N5).` });
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev <= 0 ? Math.max(0, studyDeck.length - 1) : prev - 1));
  };

  const handleNext = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1 >= studyDeck.length ? 0 : prev + 1));
  };

  const toggleAutoPlay = async () => {
    if (isAutoPlaying) {
      autoPlayRef.current = false;
      setIsAutoPlaying(false);
      stopJapaneseSpeech();
      return;
    }
    if (studyDeck.length === 0) return;

    autoPlayRef.current = true;
    setIsAutoPlaying(true);

    let idx = safeIndex;
    while (autoPlayRef.current && idx < studyDeck.length) {
      setCardIndex(idx);
      setIsFlipped(false);
      const item = studyDeck[idx];
      await new Promise<void>((resolve) => {
        speakJapanese(item.reading || item.word, { rate: 0.92, onEnd: () => setTimeout(resolve, 650) });
        setTimeout(resolve, 2600);
      });
      if (!autoPlayRef.current) break;
      setIsFlipped(true);
      await new Promise<void>((resolve) => {
        speakJapanese(item.exampleJa, { rate: 0.9, onEnd: () => setTimeout(resolve, 900) });
        setTimeout(resolve, 4200);
      });
      idx += 1;
    }
    autoPlayRef.current = false;
    setIsAutoPlaying(false);
  };

  const handleImportDay = async () => {
    setImporting('day');
    setNotice(null);
    try {
      const converted = activeDayPlan.words.map((w) => convertN5EntryToJpVocab(w, userId));
      const res = await onImportWords(converted);
      setNotice({
        type: 'ok',
        text: `Đã nạp Ngày ${activeDayPlan.day} (${res.count} từ) vào kho từ vựng SM-2 (${res.storageMode === 'firestore' ? 'Firestore + Bộ nhớ trình duyệt' : 'Bộ nhớ trình duyệt'}).`,
      });
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Không thể nạp từ vựng.' });
    } finally {
      setImporting(null);
    }
  };

  const handleImportAll = async () => {
    setImporting('all');
    setNotice(null);
    try {
      const converted = ALL_N5_PDF_WORDS.map((w) => convertN5EntryToJpVocab(w, userId));
      const res = await onImportWords(converted);
      setNotice({
        type: 'ok',
        text: `Đã nạp toàn bộ ${res.count} từ vựng N5 từ PDF vào cơ sở dữ liệu tiếng Nhật (${res.storageMode === 'firestore' ? 'đã đồng bộ Firestore' : 'đã lưu sẵn cục bộ; hãy xuất bản firestore.rules để đồng bộ đám mây'}).`,
      });
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Không thể nạp toàn bộ kho N5.' });
    } finally {
      setImporting(null);
    }
  };

  // Quiz question builder
  const quizWord = studyDeck[quizIndex % Math.max(1, studyDeck.length)] || null;
  const quizOptions = useMemo(() => {
    if (!quizWord) return [];
    const pool = ALL_N5_PDF_WORDS.filter((w) => w.id !== quizWord.id && w.meaning !== quizWord.meaning);
    const distractors = shuffleArray(pool).slice(0, 3);
    return shuffleArray([quizWord, ...distractors]);
  }, [quizWord?.id]);

  // Keyboard shortcuts for fast flashcard study
  useEffect(() => {
    if (mode !== 'flashcard') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((p) => !p);
      } else if (e.code === 'ArrowRight') {
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        handlePrev();
      } else if (e.key.toLowerCase() === 's' && currentCard) {
        speakJapanese(currentCard.reading || currentCard.word, { rate: 1.0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, currentCard?.id, studyDeck.length]);

  return (
    <div className="space-y-6">
      {/* Top Progress & Database Sync Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-indigo-700">
              <span>Lộ trình 20 ngày N5</span>
              <span className="text-slate-300">·</span>
              <span className="tabular-nums">{N5_TOTAL_COUNTS.total} từ chuẩn PDF</span>
              <span className="text-slate-300">·</span>
              <a
                href={N5_PDF_SOURCE_PATH}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:underline text-slate-600"
              >
                Xem PDF gốc
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              20 Ngày Chinh Phục Từ Vựng N5
            </h3>
            <p className="text-xs text-slate-600">
              {N5_TOTAL_COUNTS.nouns} Danh từ · {N5_TOTAL_COUNTS.verbs} Động từ · {N5_TOTAL_COUNTS.adverbs} Trạng từ · {N5_TOTAL_COUNTS.naAdj} Tính từ Na · {N5_TOTAL_COUNTS.iAdj} Tính từ I · {N5_TOTAL_COUNTS.preNounAdj} Định danh · {N5_TOTAL_COUNTS.particles} Trợ từ ({N5_TOTAL_COUNTS.katakanaTagged} thẻ gắn nhãn Katakana)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleImportDay}
              disabled={importing !== null}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {importing === 'day' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5 text-indigo-700" />}
              Nạp Ngày {selectedDay} vào kho
            </button>
            <button
              type="button"
              onClick={handleImportAll}
              disabled={importing !== null}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {importing === 'all' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              Nạp cả {N5_TOTAL_COUNTS.total} từ ({syncedN5Count} đã nạp)
            </button>
          </div>
        </div>

        {/* Overall Mastery Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">
              Tiến độ tổng thể: <span className="tabular-nums font-bold text-indigo-800">{progress.masteredIds.length}/{N5_TOTAL_COUNTS.total}</span> từ đã thuộc · <span className="tabular-nums">{progress.completedDays.length}/20</span> ngày hoàn thành
            </span>
            <span className="tabular-nums font-bold text-indigo-800">{overallPercent}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-700 transition-all duration-300"
              style={{ width: `${Math.min(100, overallPercent)}%` }}
            />
          </div>
        </div>

        {notice && (
          <div
            className={`rounded-lg px-3.5 py-2.5 text-xs font-medium border ${
              notice.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {notice.text}
          </div>
        )}
      </div>

      {/* 20-Day Selector Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900">Chọn ngày học (1 → 20)</h4>
          <button
            type="button"
            onClick={() => {
              setKatakanaOnly((p) => !p);
              setCardIndex(0);
              setIsFlipped(false);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              katakanaOnly
                ? 'bg-orange-50 border-orange-400 text-orange-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Lọc riêng {N5_TOTAL_COUNTS.katakanaTagged} từ Katakana N5
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-10 gap-2">
          {N5_ROADMAP_DAYS.map((day) => {
            const doneCount = day.words.filter((w) => masteredSet.has(w.id)).length;
            const isComplete = completedDaySet.has(day.day) || doneCount === day.words.length;
            const active = !katakanaOnly && selectedDay === day.day;
            const pct = Math.round((doneCount / Math.max(1, day.words.length)) * 100);

            return (
              <button
                key={day.day}
                type="button"
                onClick={() => handleSelectDay(day.day)}
                className={`relative rounded-xl p-2 text-left border transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-700 border-indigo-700 text-white shadow-sm'
                    : isComplete
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-slate-50/70 border-slate-200 hover:border-indigo-300 text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tabular-nums">N{day.day}</span>
                  {isComplete && (
                    <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'text-emerald-200' : 'text-emerald-600'}`} />
                  )}
                </div>
                <p className={`text-[10px] mt-0.5 tabular-nums ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                  {doneCount}/{day.words.length}
                </p>
                <div className={`mt-1.5 h-1 rounded-full overflow-hidden ${active ? 'bg-indigo-500' : 'bg-slate-200'}`}>
                  <div
                    className={`h-full ${active ? 'bg-white' : isComplete ? 'bg-emerald-600' : 'bg-indigo-600'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Day Header & Mode Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h4 className="text-base font-bold text-slate-900">
            {katakanaOnly ? 'Tổng duyệt Katakana N5' : `Ngày ${activeDayPlan.day}: ${activeDayPlan.title}`}
          </h4>
          <p className="text-xs text-slate-500">
            {katakanaOnly
              ? 'Toàn bộ từ ngoại lai Katakana trong PDF (trích từ mục Danh từ & Từ vựng Katakana N5).'
              : activeDayPlan.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-slate-100 p-0.5 rounded-lg">
            {([
              { id: 'flashcard', label: 'Flashcard' },
              { id: 'quiz', label: 'Luyện nghe chọn nghĩa' },
              { id: 'list', label: 'Danh sách' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  setQuizAnswer(null);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  mode === m.id ? 'bg-white text-indigo-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {!katakanaOnly && (
            <button
              type="button"
              onClick={() => markDayCompleted(activeDayPlan.day)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Hoàn thành Ngày {activeDayPlan.day}
            </button>
          )}
        </div>
      </div>

      {/* ==================== MODE: FLASHCARD ==================== */}
      {mode === 'flashcard' && currentCard && (
        <div className="space-y-4">
          {/* Controls bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleAutoPlay}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border cursor-pointer ${
                  isAutoPlaying
                    ? 'bg-orange-600 border-orange-600 text-white'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                }`}
              >
                {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isAutoPlaying ? 'Dừng tự phát' : 'Tự phát luyện nghe'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShuffledOrder((p) => !p);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium border cursor-pointer ${
                  shuffledOrder
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                Trộn thẻ
              </button>
              <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer select-none ml-1">
                <input
                  type="checkbox"
                  checked={showReadingHint}
                  onChange={(e) => setShowReadingHint(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600"
                />
                Hiện cách đọc
              </label>
            </div>
            <span className="text-slate-500 tabular-nums">
              Thẻ <strong>{safeIndex + 1}</strong> / {studyDeck.length} · Phím tắt: Space (lật), ←/→ (đổi thẻ), S (đọc)
            </span>
          </div>

          {/* 3D Flip Card */}
          <div className="perspective-1000 w-full max-w-2xl mx-auto">
            <div
              onClick={() => setIsFlipped((p) => !p)}
              className={`relative w-full min-h-[340px] rounded-2xl border-2 transition-all duration-300 cursor-pointer select-none p-7 flex flex-col justify-between shadow-sm ${
                isFlipped
                  ? 'bg-indigo-50/70 border-indigo-400'
                  : 'bg-white border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold text-indigo-800">
                  {currentCard.category}
                  {currentCard.isKatakana ? ' · Katakana' : ''}
                  {' · '}#{currentCard.num}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWordMastered(currentCard);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                    masteredSet.has(currentCard.id)
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {masteredSet.has(currentCard.id) ? 'Đã thuộc' : 'Đánh dấu thuộc'}
                </button>
              </div>

              {!isFlipped ? (
                <div className="text-center py-6 space-y-4">
                  <p className="text-5xl sm:text-6xl font-bold text-slate-900 tracking-wide">
                    {currentCard.word}
                  </p>
                  {showReadingHint && (
                    <div className="space-y-0.5">
                      <p className="text-lg font-medium text-indigo-700">{currentCard.reading}</p>
                      <p className="text-xs text-slate-500 tracking-wider">{currentCard.romaji}</p>
                    </div>
                  )}
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapanese(currentCard.reading || currentCard.word, { rate: 1.0 });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      Nghe chuẩn (1.0x)
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapanese(currentCard.reading || currentCard.word, { rate: 0.72 });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      <Headphones className="w-4 h-4" />
                      Chậm (0.72x)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-4 space-y-4 text-center">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Nghĩa tiếng Việt</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{currentCard.meaning}</p>
                    <p className="text-sm text-indigo-800 font-medium mt-1">
                      {currentCard.word} · {currentCard.reading} · {currentCard.romaji}
                    </p>
                  </div>

                  <div className="bg-white border border-indigo-100 rounded-xl p-4 text-left space-y-2 max-w-lg mx-auto">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-base font-semibold text-slate-900 leading-relaxed">
                        {currentCard.exampleJa}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakJapanese(currentCard.exampleJa, { rate: 0.92 });
                        }}
                        className="p-2 rounded-lg text-indigo-700 hover:bg-indigo-50 shrink-0 cursor-pointer"
                        title="Nghe câu ví dụ"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-slate-600">{currentCard.exampleVi}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{isFlipped ? 'Nhấn vào thẻ để xem mặt trước' : 'Nhấn vào thẻ để lật xem nghĩa & ví dụ'}</span>
                <span className="inline-flex items-center gap-1 font-medium text-indigo-700">
                  <RotateCcw className="w-3.5 h-3.5" />
                  Lật thẻ
                </span>
              </div>
            </div>
          </div>

          {/* Card Navigation */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Từ trước
            </button>
            <button
              type="button"
              onClick={() => {
                if (!masteredSet.has(currentCard.id)) toggleWordMastered(currentCard);
                handleNext();
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Đã thuộc &amp; Tiếp
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 cursor-pointer"
            >
              Tiếp theo
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ==================== MODE: LISTENING QUIZ ==================== */}
      {mode === 'quiz' && quizWord && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-indigo-800">
              Luyện nghe &amp; chọn nghĩa · Câu <span className="tabular-nums">{quizIndex + 1}</span>/{studyDeck.length}
            </span>
            <span className="tabular-nums font-semibold text-emerald-700">
              Đúng: {quizScore.correct}/{quizScore.total}
            </span>
          </div>

          <div className="text-center space-y-3 py-2">
            <p className="text-4xl font-bold text-slate-900">{quizWord.word}</p>
            <button
              type="button"
              onClick={() => speakJapanese(quizWord.reading || quizWord.word, { rate: 0.92 })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              Nghe phát âm
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {quizOptions.map((opt) => {
              const chosen = quizAnswer === opt.id;
              const isCorrect = opt.id === quizWord.id;
              const reveal = quizAnswer !== null;
              let cls = 'bg-white border-slate-200 hover:border-indigo-400 text-slate-800';
              if (reveal && isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
              else if (reveal && chosen && !isCorrect) cls = 'bg-red-50 border-red-400 text-red-800';

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={reveal}
                  onClick={() => {
                    setQuizAnswer(opt.id);
                    setQuizScore((prev) => ({
                      correct: prev.correct + (isCorrect ? 1 : 0),
                      total: prev.total + 1,
                    }));
                    if (isCorrect && !masteredSet.has(quizWord.id)) {
                      toggleWordMastered(quizWord);
                    }
                  }}
                  className={`p-3.5 rounded-xl border text-left text-sm transition-colors cursor-pointer ${cls}`}
                >
                  {opt.meaning}
                </button>
              );
            })}
          </div>

          {quizAnswer !== null && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <div className="text-xs text-slate-700 space-y-0.5">
                <p className="font-semibold text-slate-900">
                  {quizWord.word} ({quizWord.reading} · {quizWord.romaji}) — {quizWord.meaning}
                </p>
                <p>{quizWord.exampleJa} · {quizWord.exampleVi}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuizAnswer(null);
                  setQuizIndex((prev) => (prev + 1 >= studyDeck.length ? 0 : prev + 1));
                }}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Câu tiếp theo
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE: SEARCHABLE LIST ==================== */}
      {mode === 'list' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCardIndex(0);
              }}
              placeholder="Tìm từ vựng, hiragana, romaji hoặc nghĩa..."
              className="flex-1 text-sm text-slate-900 focus:outline-none"
            />
            <span className="text-xs text-slate-500 tabular-nums">{studyDeck.length} từ</span>
          </div>
          <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
            {studyDeck.map((w) => {
              const done = masteredSet.has(w.id);
              return (
                <div key={w.id} className="px-4 py-3 flex items-start justify-between gap-3 hover:bg-slate-50/70">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleWordMastered(w)}
                      className={`mt-0.5 cursor-pointer ${done ? 'text-emerald-600' : 'text-slate-300 hover:text-slate-500'}`}
                      title={done ? 'Đã thuộc' : 'Đánh dấu đã thuộc'}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-base font-bold text-slate-900">{w.word}</span>
                        <span className="text-xs font-medium text-indigo-700">{w.reading}</span>
                        <span className="text-xs text-slate-400">{w.romaji}</span>
                        <span className="text-xs text-slate-500">· {w.category}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-800">{w.meaning}</p>
                      <p className="text-xs text-slate-500">
                        {w.exampleJa} — {w.exampleVi}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakJapanese(w.reading || w.word, { rate: 1.0 })}
                      className="p-2 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                      title="Nghe từ"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speakJapanese(w.exampleJa, { rate: 0.92 })}
                      className="p-2 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                      title="Nghe câu ví dụ"
                    >
                      <Headphones className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
