import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Loader2,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  JlptLevel,
  JpGrammarDrill,
  JpGrammarLesson,
  JpGrammarReview,
  JpGrammarReviewResult,
} from '../../types/japanese';
import { convertRomajiToKana } from '../../lib/japaneseLinguistics';
import { speakJapanese } from '../../lib/japaneseTts';
import { FuriganaText } from './FuriganaText';

interface JapaneseGrammarAgentPanelProps {
  lessons: JpGrammarLesson[];
  reviews: JpGrammarReview[];
  selectedLevel: JlptLevel | 'ALL';
  onToggleLessonComplete: (lesson: JpGrammarLesson) => Promise<void>;
  onSaveReview: (review: JpGrammarReview) => Promise<void>;
  userId: string;
}

const REGISTER_LABELS: Record<string, string> = {
  casual: 'Thân mật (Casual)',
  polite: 'Lịch sự (Teineigo)',
  keigo: 'Kính ngữ (Keigo)',
  written: 'Văn viết',
};

export const JapaneseGrammarAgentPanel: React.FC<JapaneseGrammarAgentPanelProps> = ({
  lessons,
  reviews,
  selectedLevel,
  onToggleLessonComplete,
  onSaveReview,
  userId,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(lessons[0]?.id || '');
  const [sentence, setSentence] = useState('');
  const [imeMode, setImeMode] = useState(true);
  const [agentLevel, setAgentLevel] = useState<JlptLevel>(
    selectedLevel === 'ALL' ? 'N4' : selectedLevel
  );
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewResult, setReviewResult] = useState<JpGrammarReviewResult | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const [drillLoading, setDrillLoading] = useState(false);
  const [drill, setDrill] = useState<JpGrammarDrill | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [drillError, setDrillError] = useState<string | null>(null);

  const filteredLessons =
    selectedLevel === 'ALL'
      ? lessons
      : lessons.filter((l) => l.jlptLevel === selectedLevel);
  const activeLesson =
    filteredLessons.find((l) => l.id === selectedLessonId) || filteredLessons[0] || null;

  const handleSentenceChange = (val: string) => {
    setSentence(imeMode ? convertRomajiToKana(val, 'hiragana') : val);
  };

  const handleRunReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sentence.trim()) return;
    setReviewLoading(true);
    setReviewError(null);
    setReviewResult(null);
    try {
      const res = await fetch('/api/japanese/grammar-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'review',
          sentence: sentence.trim(),
          grammarPattern: activeLesson?.pattern,
          jlptLevel: activeLesson?.jlptLevel || agentLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Agent review ngữ pháp gặp lỗi.');
      const parsed = data as JpGrammarReviewResult;
      setReviewResult(parsed);

      const newReview: JpGrammarReview = {
        id: `jpr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        userId,
        grammarPattern: activeLesson?.pattern || 'Tự do',
        userSentence: sentence.trim(),
        correctedSentence: parsed.correctedSentence,
        correctedTokens: parsed.correctedTokens,
        register: parsed.register,
        score: parsed.score,
        particleIssues: parsed.particleIssues || [],
        conjugationIssues: parsed.conjugationIssues || [],
        explanationVi: parsed.explanationVi,
        naturalAlternative: parsed.naturalAlternative,
        jlptLevel: activeLesson?.jlptLevel || agentLevel,
        createdAt: new Date().toISOString(),
      };
      await onSaveReview(newReview);
    } catch (err: any) {
      setReviewError(err?.message || 'Không thể kết nối Grammar Review Agent.');
    } finally {
      setReviewLoading(false);
    }
  };

  const handleGenerateDrill = async () => {
    setDrillLoading(true);
    setDrillError(null);
    setDrill(null);
    setSelectedOption(null);
    const recentMistakes = reviews
      .slice(0, 5)
      .flatMap((r) => [
        ...(r.particleIssues || []).map((i) => `${i.original}->${i.suggestion}`),
        ...(r.conjugationIssues || []).map((i) => `${i.original}->${i.suggestion}`),
      ])
      .slice(0, 6);

    try {
      const res = await fetch('/api/japanese/grammar-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'drill',
          grammarPattern: activeLesson?.pattern,
          jlptLevel: activeLesson?.jlptLevel || agentLevel,
          recentMistakes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể tạo bài tập.');
      setDrill(data as JpGrammarDrill);
    } catch (err: any) {
      setDrillError(err?.message || 'Không thể tạo bài tập ngữ pháp.');
    } finally {
      setDrillLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Grammar Library */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Ngữ pháp N5–N2 ({filteredLessons.length})
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {filteredLessons.filter((l) => l.isCompleted).length} đã nắm
            </span>
          </div>

          {filteredLessons.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Chưa có bài ngữ pháp ở cấp độ này. Bấm &ldquo;Nạp bộ mẫu N5–N2&rdquo; để bắt đầu.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
              {filteredLessons.map((lesson) => {
                const active = activeLesson?.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLessonId(lesson.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-50 border-indigo-400'
                        : 'bg-white border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-indigo-700">
                        {lesson.jlptLevel} · {lesson.register}
                      </span>
                      {lesson.isCompleted && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">{lesson.pattern}</p>
                    <p className="text-xs text-slate-600 line-clamp-1">{lesson.title}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Active Lesson + AI Grammar Review Agent */}
        <div className="lg:col-span-7 space-y-5">
          {activeLesson && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-medium text-indigo-700">
                    {activeLesson.jlptLevel} · {activeLesson.register}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {activeLesson.title}
                  </h3>
                  <p className="text-sm text-slate-700 font-medium mt-1">{activeLesson.pattern}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleLessonComplete(activeLesson)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                    activeLesson.isCompleted
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {activeLesson.isCompleted ? 'Đã thuộc' : 'Đánh dấu đã nắm'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="font-semibold text-slate-700 mb-1">Cách kết nối</p>
                  <p className="text-slate-600 leading-relaxed">{activeLesson.formation}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="font-semibold text-slate-700 mb-1">Sắc thái &amp; Ngữ cảnh</p>
                  <p className="text-slate-600 leading-relaxed">{activeLesson.nuance}</p>
                </div>
              </div>

              {activeLesson.examples.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700">Ví dụ tự nhiên</p>
                  {activeLesson.examples.map((ex, idx) => (
                    <div key={idx} className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 space-y-1">
                      <FuriganaText
                        text={ex.japanese}
                        tokens={ex.tokens}
                        showFurigana
                        showRomaji
                        romaji={ex.romaji}
                        speakable
                        className="text-base font-medium text-slate-900"
                      />
                      <p className="text-xs text-slate-600">{ex.vietnamese}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeLesson.commonMistakes.length > 0 && (
                <div className="rounded-lg bg-amber-50/70 border border-amber-200/70 p-3 space-y-1">
                  <p className="text-xs font-semibold text-amber-900">Lỗi người Việt thường gặp</p>
                  {activeLesson.commonMistakes.map((m, idx) => (
                    <p key={idx} className="text-xs text-amber-800 flex items-start gap-1.5">
                      <ChevronRight className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>{m}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Grammar Review Agent Form */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-700" />
                  Agent Review Ngữ Pháp &amp; Sửa Câu
                </h3>
                <p className="text-xs text-slate-500">
                  Phát hiện lỗi trợ từ (は/が/に/で/を), chia thể, văn phong và chấm điểm tự nhiên.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={agentLevel}
                  onChange={(e) => setAgentLevel(e.target.value as JlptLevel)}
                  className="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-700 bg-white"
                >
                  <option value="N5">N5</option>
                  <option value="N4">N4</option>
                  <option value="N3">N3</option>
                  <option value="N2">N2</option>
                </select>
                <button
                  type="button"
                  onClick={() => setImeMode((p) => !p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer whitespace-nowrap ${
                    imeMode
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  IME Romaji→かな: {imeMode ? 'Bật' : 'Tắt'}
                </button>
              </div>
            </div>

            <form onSubmit={handleRunReview} className="space-y-3">
              <textarea
                rows={2}
                value={sentence}
                onChange={(e) => handleSentenceChange(e.target.value)}
                placeholder="Gõ câu tiếng Nhật (ví dụ: watashi ha toshokan ni nihongo wo benkyoushimasu)..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={reviewLoading || !sentence.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {reviewLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Chấm &amp; Sửa câu
                </button>
                <button
                  type="button"
                  onClick={handleGenerateDrill}
                  disabled={drillLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {drillLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-indigo-600" />}
                  Tạo bài tập thích ứng
                </button>
              </div>
            </form>

            {reviewError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {reviewError}
              </div>
            )}

            {reviewResult && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">
                      Văn phong: {REGISTER_LABELS[reviewResult.register] || reviewResult.register}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {reviewResult.isNatural ? 'Câu tự nhiên, chính xác' : 'Câu đã được hiệu chỉnh'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold tabular-nums text-indigo-800">{reviewResult.score}</span>
                    <span className="text-xs text-slate-500">/100</span>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">Câu chuẩn</p>
                  <FuriganaText
                    text={reviewResult.correctedSentence}
                    tokens={reviewResult.correctedTokens}
                    showFurigana
                    speakable
                    className="text-base font-semibold text-emerald-900"
                  />
                </div>

                {reviewResult.naturalAlternative && reviewResult.naturalAlternative !== reviewResult.correctedSentence && (
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2">
                    <span>
                      <strong>Cách nói bản xứ:</strong> {reviewResult.naturalAlternative}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakJapanese(reviewResult.naturalAlternative)}
                      className="text-slate-400 hover:text-indigo-700 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {(reviewResult.particleIssues.length > 0 || reviewResult.conjugationIssues.length > 0) && (
                  <div className="space-y-1.5">
                    {[...reviewResult.particleIssues, ...reviewResult.conjugationIssues].map((issue, idx) => (
                      <div key={idx} className="text-xs bg-white border border-amber-200/80 rounded-lg px-3 py-2">
                        <span className="line-through text-red-700">{issue.original}</span>
                        <span className="mx-1.5 text-slate-400">→</span>
                        <span className="font-semibold text-emerald-800">{issue.suggestion}</span>
                        <p className="text-slate-600 mt-0.5">{issue.explanationVi}</p>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-slate-700 leading-relaxed">{reviewResult.explanationVi}</p>
              </div>
            )}

            {drillError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {drillError}
              </div>
            )}

            {drill && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
                <p className="text-[11px] font-semibold text-indigo-800 uppercase tracking-wide">
                  Bài tập thích ứng · {drill.jlptLevel} · {drill.grammarPattern}
                </p>
                <p className="text-sm font-semibold text-slate-900">{drill.questionVi}</p>
                <p className="text-base font-medium text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2">
                  {drill.promptJapanese}
                </p>
                {drill.options && drill.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {drill.options.map((opt) => {
                      const picked = selectedOption === opt;
                      const isCorrect = opt === drill.answer;
                      const reveal = selectedOption !== null;
                      let cls = 'bg-white border-slate-200 text-slate-800 hover:border-indigo-400';
                      if (reveal && isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                      else if (reveal && picked && !isCorrect) cls = 'bg-red-50 border-red-400 text-red-800';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedOption(opt)}
                          className={`text-left px-3 py-2 rounded-lg border text-sm transition-colors cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}
                {selectedOption !== null && (
                  <div className="text-xs bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-slate-700 leading-relaxed">
                    <p className="font-semibold text-slate-900 mb-0.5">
                      {selectedOption === drill.answer ? 'Chính xác!' : `Đáp án đúng: ${drill.answer}`}
                    </p>
                    <p>{drill.explanationVi}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review history */}
      {reviews.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">Lịch sử review gần đây ({reviews.length})</h4>
          <div className="divide-y divide-slate-100">
            {reviews.slice(0, 6).map((rev) => (
              <div key={rev.id} className="py-2.5 flex items-start justify-between gap-4 text-xs">
                <div className="min-w-0">
                  <p className="text-slate-500 truncate">{rev.userSentence}</p>
                  <p className="text-slate-900 font-medium mt-0.5 truncate">→ {rev.correctedSentence}</p>
                </div>
                <span className="tabular-nums font-semibold text-indigo-800 shrink-0">
                  {rev.jlptLevel} · {rev.score}/100
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
