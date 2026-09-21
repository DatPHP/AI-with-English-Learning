import React, { useState, useRef, useEffect } from 'react';
import { 
  Award, 
  BookOpen, 
  FileText, 
  Trophy, 
  ChevronDown, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardHeaderProgressProps {
  totalFlashcards: number;
  masteredFlashcards: number;
  totalGrammar: number;
  completedGrammar: number;
  challengeCompletedDays: number;
  totalChallengeDays?: number;
  onNavigateTab: (tab: 'vocabulary' | 'grammar' | 'challenge' | 'input') => void;
}

export function DashboardHeaderProgress({
  totalFlashcards,
  masteredFlashcards,
  totalGrammar,
  completedGrammar,
  challengeCompletedDays,
  totalChallengeDays = 30,
  onNavigateTab,
}: DashboardHeaderProgressProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Percentages for the 3 individual pillars
  const vocabPercent = totalFlashcards > 0 
    ? Math.min(100, Math.round((masteredFlashcards / totalFlashcards) * 100)) 
    : 0;

  const grammarPercent = totalGrammar > 0 
    ? Math.min(100, Math.round((completedGrammar / totalGrammar) * 100)) 
    : 0;

  const challengePercent = Math.min(100, Math.round((challengeCompletedDays / totalChallengeDays) * 100));

  // Overall completion percentage across all 3 key pillars (equal weights 1/3 each)
  const overallPercent = Math.min(
    100,
    Math.round((vocabPercent + grammarPercent + challengePercent) / 3)
  );

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Performance status badge
  const getStatusText = (pct: number) => {
    if (pct >= 100) return { label: 'Hoàn hảo', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    if (pct >= 75) return { label: 'Bứt phá', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
    if (pct >= 40) return { label: 'Tiến bộ', color: 'bg-blue-100 text-blue-800 border-blue-200' };
    if (pct > 0) return { label: 'Khởi động', color: 'bg-amber-100 text-amber-800 border-amber-200' };
    return { label: 'Mới bắt đầu', color: 'bg-gray-100 text-gray-700 border-gray-200' };
  };

  const status = getStatusText(overallPercent);

  return (
    <div ref={containerRef} className="relative">
      {/* Compact Trigger Button on the Top Header */}
      <button
        type="button"
        id="dashboard-header-progress-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-gray-50 to-indigo-50/50 hover:from-gray-100 hover:to-indigo-100/70 border border-indigo-100 hover:border-indigo-300 transition-all shadow-xs cursor-pointer select-none group"
        title="Xem chi tiết % tổng tiến độ học tập: Từ vựng, Ngữ pháp và Thử thách 30 ngày"
      >
        <div className="relative flex items-center justify-center">
          <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <TrendingUp className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </div>
          {overallPercent >= 100 && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white animate-pulse" />
          )}
        </div>

        {/* Text & Bar summary */}
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-gray-700 uppercase tracking-tight hidden sm:inline">
              Tiến độ bài học
            </span>
            <span className="text-[11px] font-black text-indigo-600 font-mono">
              {overallPercent}%
            </span>
            <span className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-full border ${status.color} hidden md:inline`}>
              {status.label}
            </span>
          </div>

          {/* Mini progress bar */}
          <div className="w-24 sm:w-32 h-1.5 bg-gray-200 rounded-full overflow-hidden mt-0.5">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${overallPercent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Mini pillar chips on large screens */}
        <div className="hidden lg:flex items-center gap-1.5 text-[10px] text-gray-500 pl-1 border-l border-gray-200 font-medium">
          <span title="Từ vựng đã thuộc" className="flex items-center gap-0.5">
            <BookOpen className="w-3 h-3 text-indigo-500" />
            {masteredFlashcards}/{totalFlashcards}
          </span>
          <span className="text-gray-300">•</span>
          <span title="Ngữ pháp đã học" className="flex items-center gap-0.5">
            <FileText className="w-3 h-3 text-purple-500" />
            {completedGrammar}/{totalGrammar}
          </span>
          <span className="text-gray-300">•</span>
          <span title="Thử thách 30 ngày IELTS" className="flex items-center gap-0.5">
            <Trophy className="w-3 h-3 text-amber-500" />
            {challengeCompletedDays}/{totalChallengeDays}
          </span>
        </div>

        <ChevronDown className={`w-3.5 h-3.5 text-gray-400 group-hover:text-indigo-600 transition-transform duration-200 ${isOpen ? 'rotate-180 text-indigo-600' : ''}`} />
      </button>

      {/* Popover / Dropdown with Detailed Breakdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute right-0 sm:left-1/2 sm:-translate-x-1/2 top-full mt-2 w-[340px] sm:w-[380px] bg-white rounded-2xl shadow-xl border border-gray-100 p-5 z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900 uppercase tracking-wide">
                    Tổng Khối Lượng Bài Học
                  </h4>
                  <p className="text-[10px] text-gray-500">
                    Bao gồm 3 khối kiến thức trọng tâm
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-lg font-black text-indigo-600 font-mono">
                  {overallPercent}%
                </span>
              </div>
            </div>

            {/* Overall Progress Bar inside popover */}
            <div className="my-3.5">
              <div className="flex justify-between text-[11px] font-medium text-gray-600 mb-1">
                <span>Tiến độ tích lũy tổng hợp</span>
                <span className="font-bold text-indigo-600">{overallPercent}/100%</span>
              </div>
              <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden p-0.5">
                <motion.div
                  className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${overallPercent}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {/* Detailed Breakdown for the 3 Categories */}
            <div className="space-y-3 pt-1">
              {/* Category 1: Từ vựng (Vocabulary) */}
              <div className="bg-gray-50 hover:bg-indigo-50/40 p-3 rounded-xl border border-gray-100 transition-colors">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-indigo-100 text-indigo-600 rounded-md">
                      <BookOpen className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-800">1. Từ vựng Flashcards</span>
                      <span className="text-[10px] text-gray-400 block font-normal">
                        {totalFlashcards > 0 
                          ? `${masteredFlashcards} / ${totalFlashcards} từ đã thuộc`
                          : 'Chưa có từ vựng nào'}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-indigo-600">
                    {vocabPercent}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div 
                    className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                    style={{ width: `${vocabPercent}%` }}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onNavigateTab(totalFlashcards > 0 ? 'vocabulary' : 'input');
                    }}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                  >
                    {totalFlashcards > 0 ? 'Ôn từ vựng' : 'Thêm từ mới'} <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Category 2: Ngữ pháp (Grammar) */}
              <div className="bg-gray-50 hover:bg-purple-50/40 p-3 rounded-xl border border-gray-100 transition-colors">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-purple-100 text-purple-600 rounded-md">
                      <FileText className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-800">2. Bài học Ngữ pháp</span>
                      <span className="text-[10px] text-gray-400 block font-normal">
                        {totalGrammar > 0 
                          ? `${completedGrammar} / ${totalGrammar} bài đã hoàn thành`
                          : 'Chưa có bài ngữ pháp'}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-purple-600">
                    {grammarPercent}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div 
                    className="h-full bg-purple-600 rounded-full transition-all duration-300"
                    style={{ width: `${grammarPercent}%` }}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onNavigateTab(totalGrammar > 0 ? 'grammar' : 'input');
                    }}
                    className="text-[10px] font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1 transition-colors"
                  >
                    {totalGrammar > 0 ? 'Học ngữ pháp' : 'Thêm bài mới'} <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Category 3: Thử thách 30 ngày (Speaking Challenge) */}
              <div className="bg-gray-50 hover:bg-amber-50/40 p-3 rounded-xl border border-gray-100 transition-colors">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="p-1 bg-amber-100 text-amber-600 rounded-md">
                      <Trophy className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-800">3. Thử thách 30 ngày IELTS</span>
                      <span className="text-[10px] text-gray-400 block font-normal">
                        {challengeCompletedDays} / {totalChallengeDays} ngày luyện nói
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-600">
                    {challengePercent}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div 
                    className="h-full bg-amber-500 rounded-full transition-all duration-300"
                    style={{ width: `${challengePercent}%` }}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onNavigateTab('challenge');
                    }}
                    className="text-[10px] font-bold text-amber-600 hover:text-amber-800 flex items-center gap-1 transition-colors"
                  >
                    Tiếp tục thử thách <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Motivational Footer */}
            <div className="mt-3.5 pt-3 border-t border-gray-100 flex items-center gap-2 text-[11px] text-gray-500 bg-indigo-50/50 p-2.5 rounded-xl">
              <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
              <p className="leading-tight">
                {overallPercent === 100 
                  ? 'Tuyệt vời! Bạn đã hoàn thành toàn bộ bài học mục tiêu.'
                  : 'Luyện tập đều đặn 15 phút mỗi ngày để nâng cao phản xạ tiếng Anh tự nhiên!'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
