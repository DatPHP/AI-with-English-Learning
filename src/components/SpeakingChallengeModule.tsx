import React, { useState, useRef, useEffect } from 'react';
import { 
  Trophy, Target, Brain, Award, Calendar, CheckCircle2, Lock, 
  ChevronLeft, ChevronRight, BookOpen, Volume2, Mic, MicOff, 
  Sparkles, RefreshCw, Flame, ArrowRight, Play, Pause, Download, 
  Lightbulb, HelpCircle, Layers, Check, MessageSquareQuote, ShieldCheck,
  Zap, Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { speakingChallengeData, ChallengeDay, ChallengeQuestion } from '../data/challengeData';
import { SpeakingChallengeProgress, ChallengeAIFeedback, UserProfile } from '../types';
import { evaluateChallengeAnswer } from '../lib/gemini';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface SpeakingChallengeModuleProps {
  user: any;
  profile: UserProfile | null;
  progress: SpeakingChallengeProgress | null;
  onUpdateProgress: (newProgress: SpeakingChallengeProgress) => void;
  speak: (text: string) => void;
}

export const SpeakingChallengeModule: React.FC<SpeakingChallengeModuleProps> = ({
  user,
  profile,
  progress,
  onUpdateProgress,
  speak
}) => {
  // Navigation & Step states
  const [selectedDay, setSelectedDay] = useState<ChallengeDay | null>(null);
  const [currentStep, setCurrentStep] = useState<'dashboard' | 'study' | 'practice' | 'summary'>('dashboard');
  const [activeStageFilter, setActiveStageFilter] = useState<number | 'all'>('all');
  const [studySubTab, setStudySubTab] = useState<'keywords' | 'ideas'>('keywords');
  const [showMethodModal, setShowMethodModal] = useState(false);

  // Practice session states
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [currentTranscripts, setCurrentTranscripts] = useState<string[]>([]);
  const [currentFeedbacks, setCurrentFeedbacks] = useState<(string | ChallengeAIFeedback)[]>([]);
  const [currentAudioUrls, setCurrentAudioUrls] = useState<string[]>([]);
  const [isAiEvaluating, setIsAiEvaluating] = useState(false);
  const [activeQuestionFeedback, setActiveQuestionFeedback] = useState<ChallengeAIFeedback | null>(null);

  // Speech Recognition state
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [showIdeaDrawer, setShowIdeaDrawer] = useState(true);
  const [speakingTimer, setSpeakingTimer] = useState(0);
  const recognitionRef = useRef<any>(null);
  const timerIntervalRef = useRef<any>(null);

  // MediaRecorder audio state
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Filtered days according to stage tab
  const filteredDays = speakingChallengeData.filter(d => 
    activeStageFilter === 'all' ? true : d.stage === activeStageFilter
  );

  // Completed & Stats
  const completedCount = progress?.completedDays?.length || 0;
  const currentStreak = progress?.completedDays?.length || 0;
  const completionPercentage = Math.round((completedCount / 30) * 100);

  // Initialize challenge if not started
  const handleStartChallenge = async () => {
    if (!user) {
      toast.error('Vui lòng đăng nhập để bắt đầu thử thách.');
      return;
    }
    const today = new Date();
    const targetDate = new Date();
    targetDate.setDate(today.getDate() + 33); // 30 days + 3 buffer days

    const initialProgress: SpeakingChallengeProgress = {
      userId: user.uid,
      startDate: today.toISOString(),
      targetEndDate: targetDate.toISOString(),
      completedDays: [],
      lastCompletedDay: 0,
      attempts: []
    };

    try {
      await setDoc(doc(db, 'speakingChallenges', user.uid), initialProgress);
      onUpdateProgress(initialProgress);
      toast.success('🎉 Đã khởi động Thử thách 30 ngày IELTS Speaking!');
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } catch (e) {
      toast.error('Không thể kích hoạt thử thách. Vui lòng thử lại.');
    }
  };

  // Select a day to open
  const handleOpenDay = (day: ChallengeDay) => {
    setSelectedDay(day);
    const isCompleted = progress?.completedDays.includes(day.day);

    if (isCompleted) {
      const attempts = progress?.attempts.filter(a => a.day === day.day) || [];
      const latest = attempts[attempts.length - 1];
      if (latest) {
        setCurrentTranscripts(latest.transcripts || []);
        setCurrentFeedbacks(
          (latest.aiFeedbacks || []).map(f => typeof f === 'string' ? JSON.parse(f) : f)
        );
        setCurrentStep('summary');
        return;
      }
    }

    // Default to study mode
    setCurrentStep('study');
    setStudySubTab('keywords');
    setCurrentQIndex(0);
    setCurrentTranscripts([]);
    setCurrentFeedbacks([]);
    setCurrentAudioUrls([]);
    setActiveQuestionFeedback(null);
  };

  // Start speech recognition & MediaRecorder audio recording together
  const startRecording = async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition && !navigator.mediaDevices) {
      toast.error('Trình duyệt của bạn không hỗ trợ ghi âm hoặc nhận diện giọng nói.');
      return;
    }

    setLiveTranscript('');
    setManualText('');
    setRecordedAudioUrl(null);
    setSpeakingTimer(0);

    // 1. Setup MediaRecorder for actual voice playback
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (e) => {
          if (e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        mediaRecorderRef.current.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const audioUrl = URL.createObjectURL(audioBlob);
          setRecordedAudioUrl(audioUrl);
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorderRef.current.start();
        setIsRecordingAudio(true);
      } catch (err) {
        console.warn('Microphone stream error:', err);
      }
    }

    // 2. Setup Web Speech Recognition for live text transcription
    if (SpeechRecognition) {
      try {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.lang = 'en-US';
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        let accumulated = '';

        recognitionRef.current.onstart = () => {
          setIsListening(true);
        };

        recognitionRef.current.onresult = (event: any) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              accumulated += ' ' + event.results[i][0].transcript;
            } else {
              interim += event.results[i][0].transcript;
            }
          }
          const full = (accumulated + ' ' + interim).trim();
          setLiveTranscript(full);
          setManualText(full);
        };

        recognitionRef.current.onerror = (event: any) => {
          if (event.error !== 'no-speech') {
            console.warn('Speech recognition warning:', event.error);
          }
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current.start();
      } catch (e) {
        console.warn('Recognition start error:', e);
      }
    }

    // Start timer
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setSpeakingTimer(prev => prev + 1);
    }, 1000);
  };

  // Stop recording
  const stopRecording = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setIsListening(false);

    if (mediaRecorderRef.current && isRecordingAudio) {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
      setIsRecordingAudio(false);
    }
  };

  // Submit answer for AI analysis
  const handleSubmitAnswer = async () => {
    stopRecording();
    const finalAnswer = (manualText || liveTranscript).trim();

    if (!finalAnswer) {
      toast.error('Vui lòng nói hoặc nhập câu trả lời trước khi gửi đánh giá.');
      return;
    }

    if (!selectedDay) return;

    setIsAiEvaluating(true);
    const activeQ = selectedDay.questions[currentQIndex];

    try {
      const feedback = await evaluateChallengeAnswer(
        `Day ${selectedDay.day}: ${selectedDay.title}`,
        activeQ.question,
        finalAnswer,
        selectedDay.keywords
      );

      setActiveQuestionFeedback(feedback);
      const newTranscripts = [...currentTranscripts];
      newTranscripts[currentQIndex] = finalAnswer;
      setCurrentTranscripts(newTranscripts);

      const newFeedbacks = [...currentFeedbacks];
      newFeedbacks[currentQIndex] = feedback;
      setCurrentFeedbacks(newFeedbacks);

      if (recordedAudioUrl) {
        const newAudios = [...currentAudioUrls];
        newAudios[currentQIndex] = recordedAudioUrl;
        setCurrentAudioUrls(newAudios);
      }

      toast.success('AI Examiner đã chấm điểm & phân tích xong!');
    } catch (e) {
      toast.error('Lỗi phân tích AI. Vui lòng thử lại.');
    } finally {
      setIsAiEvaluating(false);
    }
  };

  // Move to next question or complete day
  const handleProceed = async () => {
    if (!selectedDay) return;

    if (currentQIndex < selectedDay.questions.length - 1) {
      // Next question
      const nextIdx = currentQIndex + 1;
      setCurrentQIndex(nextIdx);
      setActiveQuestionFeedback(null);
      setLiveTranscript('');
      setManualText('');
      setRecordedAudioUrl(null);
      setSpeakingTimer(0);
      setTimeout(() => speak(selectedDay.questions[nextIdx].question), 500);
    } else {
      // Completed all questions for this day!
      await handleCompleteDay();
    }
  };

  // Finish day and save to Firestore
  const handleCompleteDay = async () => {
    if (!selectedDay || !user || !progress) return;

    const alreadyCompleted = progress.completedDays.includes(selectedDay.day);
    const updatedCompleted = alreadyCompleted 
      ? progress.completedDays 
      : [...progress.completedDays, selectedDay.day].sort((a, b) => a - b);

    const newAttempt = {
      day: selectedDay.day,
      completedAt: new Date().toISOString(),
      transcripts: currentTranscripts,
      aiFeedbacks: currentFeedbacks.map(f => typeof f === 'object' ? JSON.stringify(f) : f)
    };

    const updatedProgress: SpeakingChallengeProgress = {
      ...progress,
      completedDays: updatedCompleted,
      lastCompletedDay: Math.max(progress.lastCompletedDay, selectedDay.day),
      attempts: [...(progress.attempts || []), newAttempt]
    };

    try {
      await setDoc(doc(db, 'speakingChallenges', user.uid), updatedProgress);
      onUpdateProgress(updatedProgress);
      setCurrentStep('summary');
      confetti({
        particleCount: 120,
        spread: 100,
        origin: { y: 0.5 }
      });
      toast.success(`🎉 Chúc mừng bạn đã hoàn thành Ngày ${selectedDay.day}!`);
    } catch (e) {
      toast.error('Lỗi khi lưu kết quả thử thách.');
    }
  };

  // Color theme mapper for Stages
  const getStageColorClasses = (stage: number) => {
    switch (stage) {
      case 1:
        return {
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          gradient: 'from-emerald-500 to-teal-600',
          lightBg: 'bg-emerald-50/60',
          border: 'border-emerald-200',
          text: 'text-emerald-700',
          button: 'bg-emerald-600 hover:bg-emerald-700 text-white'
        };
      case 2:
        return {
          badge: 'bg-blue-50 text-blue-700 border-blue-200',
          gradient: 'from-blue-500 to-cyan-600',
          lightBg: 'bg-blue-50/60',
          border: 'border-blue-200',
          text: 'text-blue-700',
          button: 'bg-blue-600 hover:bg-blue-700 text-white'
        };
      case 3:
      default:
        return {
          badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          gradient: 'from-indigo-600 to-purple-600',
          lightBg: 'bg-indigo-50/60',
          border: 'border-indigo-200',
          text: 'text-indigo-700',
          button: 'bg-indigo-600 hover:bg-indigo-700 text-white'
        };
    }
  };

  // Format timer seconds into mm:ss
  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
    };
  }, []);

  // -------------------------------------------------------------
  // RENDER: If challenge has not been activated yet
  // -------------------------------------------------------------
  if (!progress) {
    return (
      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-indigo-50 text-center max-w-3xl mx-auto">
        <div className="relative inline-block mx-auto mb-6">
          <div className="w-24 h-24 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-3xl flex items-center justify-center shadow-lg shadow-amber-200 rotate-3">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <span className="absolute -bottom-2 -right-2 bg-emerald-500 text-white text-xs px-2.5 py-0.5 rounded-full font-bold shadow-xs">
            30 Days
          </span>
        </div>

        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">
          30-Day IELTS Speaking Challenge
        </h2>
        <p className="text-sm md:text-base text-gray-600 max-w-xl mx-auto mb-8 font-medium leading-relaxed">
          "Motivation gets you started. Consistency keeps you going."
          <br />
          <span className="text-xs text-gray-400 italic">
            Lộ trình 30 ngày luyện nói chuẩn phương pháp Ebook IELTS Nguyễn Huyền kết hợp AI Examiner chấm điểm 24/7.
          </span>
        </p>

        {/* 3 Stages Preview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-left">
          <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs mb-3">
              GĐ 1
            </div>
            <h4 className="font-bold text-emerald-950 text-sm mb-1">Cơ bản & Hằng ngày</h4>
            <p className="text-xs text-emerald-700/80 leading-relaxed">Day 1 - Day 10: Xây dựng phản xạ về bản thân, quê hương, thói quen và mục tiêu.</p>
          </div>
          <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-100">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs mb-3">
              GĐ 2
            </div>
            <h4 className="font-bold text-blue-950 text-sm mb-1">Phát triển Ý tưởng</h4>
            <p className="text-xs text-blue-700/80 leading-relaxed">Day 11 - Day 20: Thảo luận sâu về công nghệ, tài chính, giáo dục và xã hội.</p>
          </div>
          <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs mb-3">
              GĐ 3
            </div>
            <h4 className="font-bold text-indigo-950 text-sm mb-1">Kể chuyện & Chuyên sâu</h4>
            <p className="text-xs text-indigo-700/80 leading-relaxed">Day 21 - Day 30: Kể chuyện quá khứ, giải quyết xung đột, tư duy và phản tư.</p>
          </div>
        </div>

        {/* 4 Steps Pedagogical Guarantee */}
        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mb-8 text-left">
          <h4 className="font-bold text-gray-900 text-sm mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" /> Phương pháp luyện tập 4 bước chuẩn sư phạm:
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-600">
            <div className="flex items-start gap-2">
              <span className="font-bold text-indigo-600">B1.</span>
              <span><strong>Mở rộng vốn từ:</strong> 10-15 keywords thực tế cho từng chủ đề.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-bold text-indigo-600">B2.</span>
              <span><strong>Làm chủ Keywords:</strong> Nghe phát âm & xem câu ví dụ thực tế.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-bold text-indigo-600">B3.</span>
              <span><strong>Triển khai câu trả lời:</strong> Lược đồ tư duy công thức A → B → C.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-bold text-indigo-600">B4.</span>
              <span><strong>Ghi âm & Chỉnh sửa:</strong> AI Examiner phân tích phát âm, ngữ điệu & gợi ý Band 8.0.</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleStartChallenge}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-10 py-4 rounded-2xl shadow-lg shadow-indigo-200 transition-all hover:scale-105 active:scale-95 text-base flex items-center gap-2 mx-auto cursor-pointer"
        >
          <Sparkles className="w-5 h-5" /> Bắt đầu Thử thách 30 ngày ngay hôm nay
        </button>
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER: Dashboard of 30 Days
  // -------------------------------------------------------------
  if (currentStep === 'dashboard') {
    return (
      <div className="space-y-6">
        {/* Progress Overview Card */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-100/50 via-purple-50/20 to-transparent rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-white shadow-md shadow-amber-200 shrink-0">
                <Trophy className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight">
                    30-Day IELTS Speaking Challenge
                  </h3>
                  <button 
                    onClick={() => setShowMethodModal(true)}
                    className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                    title="Xem phương pháp 4 bước học tập"
                  >
                    <HelpCircle className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 font-medium mt-0.5">
                  Đã hoàn thành <strong className="text-indigo-600 font-bold">{completedCount}</strong> / 30 ngày ({completionPercentage}%) • Chuỗi kiên trì: <strong className="text-orange-500">{currentStreak} ngày 🔥</strong>
                </p>
              </div>
            </div>

            <div className="flex-1 max-w-md w-full">
              <div className="flex justify-between text-xs font-semibold text-gray-500 mb-1.5">
                <span>Tiến độ tổng quan</span>
                <span className="text-indigo-600 font-bold">{completionPercentage}%</span>
              </div>
              <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden p-0.5">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600 rounded-full transition-all duration-700 shadow-xs"
                  style={{ width: `${Math.max(completionPercentage, 3)}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
              <Calendar className="w-4 h-4 text-indigo-500" />
              <span>Dự kiến hoàn thành: {new Date(progress.targetEndDate).toLocaleDateString('vi-VN')}</span>
            </div>
          </div>

          {/* Motivational Quote Banner */}
          <div className="mt-6 pt-5 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-gray-600">
            <div className="flex items-center gap-2">
              <MessageSquareQuote className="w-4 h-4 text-indigo-500 shrink-0" />
              <span className="italic font-medium">"Motivation gets you started. Consistency keeps you going." — IELTS Nguyễn Huyền</span>
            </div>
            <button 
              onClick={() => setShowMethodModal(true)}
              className="text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>Xem hướng dẫn 4 bước luyện nói</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Stage Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setActiveStageFilter('all')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeStageFilter === 'all'
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Tất cả 30 ngày
          </button>
          <button
            onClick={() => setActiveStageFilter(1)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeStageFilter === 1
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-200'
                : 'bg-white text-emerald-800 hover:bg-emerald-50 border border-emerald-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            Giai đoạn 1: Cơ bản & Hằng ngày (Day 1 - 10)
          </button>
          <button
            onClick={() => setActiveStageFilter(2)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeStageFilter === 2
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                : 'bg-white text-blue-800 hover:bg-blue-50 border border-blue-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
            Giai đoạn 2: Phát triển Ý tưởng (Day 11 - 20)
          </button>
          <button
            onClick={() => setActiveStageFilter(3)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeStageFilter === 3
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                : 'bg-white text-indigo-800 hover:bg-indigo-50 border border-indigo-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block" />
            Giai đoạn 3: Kể chuyện Chuyên sâu (Day 21 - 30)
          </button>
        </div>

        {/* 30 Days Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDays.map((item) => {
            const isCompleted = progress.completedDays.includes(item.day);
            const isNextToLearn = item.day === (progress.lastCompletedDay + 1);
            const stageColors = getStageColorClasses(item.stage);

            return (
              <motion.div
                key={item.day}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.15 }}
                onClick={() => handleOpenDay(item)}
                className={`relative p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                  isCompleted 
                    ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400 hover:shadow-md' 
                    : isNextToLearn
                    ? 'bg-white border-indigo-300 ring-2 ring-indigo-500/20 shadow-md hover:border-indigo-500'
                    : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider ${stageColors.badge}`}>
                      Giai đoạn {item.stage} • Ngày {item.day}
                    </span>
                    {isCompleted ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Đã xong
                      </span>
                    ) : isNextToLearn ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full animate-pulse">
                        <Flame className="w-3.5 h-3.5 text-orange-500" /> Ngày tiếp theo
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-gray-400">
                        Chưa học
                      </span>
                    )}
                  </div>

                  <h4 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors text-base line-clamp-1 mb-1">
                    {item.title}
                  </h4>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-4">
                    {item.subtitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-gray-400" /> {item.keywords.length} từ khóa
                    </span>
                    <span className="flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-gray-400" /> {item.questions.length} câu hỏi
                    </span>
                  </div>

                  <span className={`font-bold flex items-center gap-1 ${isCompleted ? 'text-emerald-600' : 'text-indigo-600'}`}>
                    {isCompleted ? 'Xem lại' : 'Luyện ngay'}
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* 4-Step Methodology Modal */}
        <AnimatePresence>
          {showMethodModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Lộ trình chuẩn IELTS Nguyễn Huyền</span>
                    <h3 className="text-2xl font-extrabold text-gray-900">Quy trình 4 Bước Luyện Nói Đỉnh Cao</h3>
                  </div>
                  <button 
                    onClick={() => setShowMethodModal(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4 text-xs md:text-sm text-gray-600 leading-relaxed">
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                    <h4 className="font-bold text-emerald-950 text-sm mb-1 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">1</span>
                      Bước 1: Mở rộng vốn từ (Vocabulary Building)
                    </h4>
                    <p>Mỗi ngày làm quen với 7-12 từ vựng/collocations quan trọng liên quan trực tiếp đến đề thi. Nghe phát âm mẫu và học cách đặt câu thực tế.</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200">
                    <h4 className="font-bold text-blue-950 text-sm mb-1 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">2</span>
                      Bước 2: Làm chủ Keywords (Mastering Keywords)
                    </h4>
                    <p>Thay vì cố gắng học vẹt cả bài dài, hãy học theo từ khóa then chốt (Keywords). Nhẩm đi nhẩm lại các cụm từ chính và ghép vào ngữ cảnh của bạn.</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
                    <h4 className="font-bold text-amber-950 text-sm mb-1 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs">3</span>
                      Bước 3: Triển khai câu trả lời (Ideas Development)
                    </h4>
                    <p>Dựa trên công thức lược đồ ý tưởng (ví dụ: <code>goal → reason → time frame</code>). Dùng câu mở đầu (Sentence Starters) để nói trôi chảy và mạch lạc.</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200">
                    <h4 className="font-bold text-indigo-950 text-sm mb-1 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">4</span>
                      Bước 4: Ghi âm & Chỉnh sửa (Recording & Polishing)
                    </h4>
                    <p>Bật ghi âm và nói thật to. Nghe lại giọng của mình để chỉnh sửa âm cuối (ending sounds) và ngữ điệu (intonation). AI Examiner sẽ chấm điểm 4 tiêu chí IELTS và nâng cấp câu trả lời lên Band 8.0!</p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                  <button
                    onClick={() => setShowMethodModal(false)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer"
                  >
                    Đã hiểu, sẵn sàng học!
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER: Day Detail / Study Mode (Step 1, 2, 3)
  // -------------------------------------------------------------
  if (currentStep === 'study' && selectedDay) {
    const stageColors = getStageColorClasses(selectedDay.stage);

    return (
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden max-w-4xl mx-auto">
        {/* Top Header */}
        <div className={`p-6 md:p-8 bg-gradient-to-r ${stageColors.gradient} text-white flex flex-col md:flex-row justify-between md:items-center gap-4`}>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentStep('dashboard')}
              className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-colors cursor-pointer text-white"
              title="Quay lại danh sách ngày"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full inline-block mb-1">
                Giai đoạn {selectedDay.stage} • Ngày {selectedDay.day}
              </span>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">{selectedDay.title}</h2>
              <p className="text-xs md:text-sm text-white/80 mt-1 leading-relaxed max-w-2xl">{selectedDay.subtitle}</p>
            </div>
          </div>

          <button
            onClick={() => {
              setCurrentStep('practice');
              setCurrentQIndex(0);
              setActiveQuestionFeedback(null);
              setLiveTranscript('');
              setManualText('');
              setTimeout(() => speak(selectedDay.questions[0].question), 400);
            }}
            className="bg-white text-gray-900 hover:bg-gray-100 font-bold px-6 py-3 rounded-2xl shadow-lg transition-all hover:scale-105 active:scale-95 text-sm flex items-center justify-center gap-2 cursor-pointer self-start md:self-auto shrink-0"
          >
            <Mic className="w-4 h-4 text-indigo-600" /> Bắt đầu Luyện nói ngay!
          </button>
        </div>

        {/* Sub Navigation: Keywords vs Idea Development */}
        <div className="p-6 md:p-8">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-6">
            <button
              onClick={() => setStudySubTab('keywords')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                studySubTab === 'keywords'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <BookOpen className="w-4 h-4" /> Bước 1 & 2: Làm chủ Keywords ({selectedDay.keywords.length})
            </button>
            <button
              onClick={() => setStudySubTab('ideas')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                studySubTab === 'ideas'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Target className="w-4 h-4" /> Bước 3: Chuẩn bị Ý tưởng & Lược đồ ({selectedDay.questions.length})
            </button>
          </div>

          {/* SubTab 1: Keywords */}
          {studySubTab === 'keywords' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <p>Nhấp vào biểu tượng loa để nghe phát âm chuẩn và nhại lại (Shadowing) từng từ khóa.</p>
                <span className="font-semibold text-indigo-600">{selectedDay.keywords.length} từ vựng then chốt</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedDay.keywords.map((kw, idx) => (
                  <div 
                    key={idx}
                    className="p-4 rounded-2xl bg-gray-50/80 border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/20 transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div>
                          <span className="font-bold text-indigo-700 text-sm group-hover:text-indigo-900 transition-colors">
                            {kw.word}
                          </span>
                          <span className="text-[11px] text-gray-500 ml-2 font-medium">
                            : {kw.meaning}
                          </span>
                        </div>
                        <button
                          onClick={() => speak(kw.word)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors cursor-pointer shrink-0"
                          title="Nghe phát âm từ này"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-gray-600 italic bg-white p-2.5 rounded-xl border border-gray-100 mt-2 leading-relaxed">
                        "{kw.example}"
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                      <button
                        onClick={() => speak(kw.example)}
                        className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <Play className="w-3 h-3" /> Nghe cả câu ví dụ
                      </button>
                      <span className="text-gray-400">Từ khóa #{idx + 1}</span>
                    </div>
                  </div>
                ))}
              </div>

              {selectedDay.grammarFocus && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-900 leading-relaxed">
                    <strong className="font-bold block mb-0.5">Điểm Ngữ Pháp / Châm Ngôn Trọng Tâm:</strong>
                    {selectedDay.grammarFocus}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SubTab 2: Ideas Development */}
          {studySubTab === 'ideas' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex items-center gap-3">
                <Lightbulb className="w-5 h-5 text-indigo-600 shrink-0" />
                <p className="text-xs text-indigo-900 leading-relaxed">
                  <strong>Bí quyết mở rộng ý:</strong> Đừng cố dịch từng câu tiếng Việt! Hãy đi theo <strong>Lược đồ tư duy (Formula)</strong> và sử dụng các <strong>Mẫu câu mở đầu (Sentence Starters)</strong> để bắt đầu câu nói mượt mà, tự nhiên.
                </p>
              </div>

              <div className="space-y-5">
                {selectedDay.questions.map((q, idx) => (
                  <div 
                    key={idx}
                    className="p-5 rounded-2xl bg-white border border-gray-200 shadow-xs hover:border-indigo-200 transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <h4 className="font-bold text-gray-900 text-base leading-snug">{q.question}</h4>
                      </div>
                      <button
                        onClick={() => speak(q.question)}
                        className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Nghe câu hỏi"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Flowchart Formula Chips */}
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-500 block mb-1.5">
                        Lược đồ triển khai ý (Formula)
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {q.ideaFormula.map((step, sIdx) => (
                          <React.Fragment key={sIdx}>
                            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 font-semibold text-xs rounded-lg border border-indigo-100">
                              {step}
                            </span>
                            {sIdx < q.ideaFormula.length - 1 && (
                              <ArrowRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* Bullet Points Guidance */}
                    {q.bulletPoints && q.bulletPoints.length > 0 && (
                      <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block mb-1.5">
                          Chi tiết các điểm cần triển khai
                        </span>
                        <ul className="space-y-1.5 text-xs text-gray-700">
                          {q.bulletPoints.map((bp, bpIdx) => (
                            <li key={bpIdx} className="flex items-start gap-2">
                              <span className="text-indigo-500 font-bold">•</span>
                              <span className="leading-relaxed">{bp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Sentence Starters */}
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block mb-1.5">
                        Gợi ý mẫu câu mở đầu (Sentence Starters)
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {q.starters.map((starter, stIdx) => (
                          <button
                            key={stIdx}
                            onClick={() => speak(starter)}
                            className="text-xs bg-gray-50 hover:bg-indigo-50 text-gray-600 hover:text-indigo-700 border border-gray-200 hover:border-indigo-200 px-3 py-1.5 rounded-lg transition-colors italic flex items-center gap-1.5 cursor-pointer"
                            title="Nhấp để nghe mẫu câu này"
                          >
                            <Volume2 className="w-3 h-3 text-indigo-400" />
                            <span>{starter}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Sample Band 8.0 Answer Preview */}
                    {q.sampleHighBand && (
                      <div className="pt-3 border-t border-gray-100">
                        <details className="text-xs group">
                          <summary className="font-bold text-indigo-600 cursor-pointer hover:underline select-none">
                            Xem câu trả lời mẫu Band 8.0 tham khảo
                          </summary>
                          <p className="mt-2 p-3 bg-indigo-50/40 rounded-xl text-gray-700 italic border border-indigo-100 leading-relaxed">
                            "{q.sampleHighBand}"
                          </p>
                          <button
                            onClick={() => speak(q.sampleHighBand!)}
                            className="mt-2 text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Nghe toàn bộ bài mẫu Band 8.0
                          </button>
                        </details>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Action */}
          <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <button
              onClick={() => setCurrentStep('dashboard')}
              className="text-xs font-bold text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              ← Quay lại Dashboard thử thách
            </button>
            <button
              onClick={() => {
                setCurrentStep('practice');
                setCurrentQIndex(0);
                setActiveQuestionFeedback(null);
                setLiveTranscript('');
                setManualText('');
                setTimeout(() => speak(selectedDay.questions[0].question), 400);
              }}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3.5 rounded-xl shadow-md transition-all hover:scale-105 active:scale-95 text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Mic className="w-4 h-4" /> Đã sẵn sàng! Bước 4: Luyện nói & Ghi âm ngay
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER: Interactive Practice & Recording Mode (Step 4)
  // -------------------------------------------------------------
  if (currentStep === 'practice' && selectedDay) {
    const activeQ = selectedDay.questions[currentQIndex];
    const totalQuestions = selectedDay.questions.length;

    return (
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden max-w-3xl mx-auto">
        {/* Top Header with Progress Bars */}
        <div className="p-6 bg-indigo-600 text-white">
          <div className="flex justify-between items-center mb-4">
            <button
              onClick={() => {
                stopRecording();
                setCurrentStep('study');
              }}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors cursor-pointer text-white flex items-center gap-1 text-xs font-bold"
            >
              <ChevronLeft className="w-4 h-4" /> Chuẩn bị ý tưởng
            </button>
            <div className="text-center">
              <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-full inline-block">
                Ngày {selectedDay.day} • Câu {currentQIndex + 1}/{totalQuestions}
              </span>
              <h3 className="font-extrabold text-sm md:text-base line-clamp-1">{selectedDay.title}</h3>
            </div>
            <button
              onClick={() => setShowIdeaDrawer(!showIdeaDrawer)}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors cursor-pointer text-white flex items-center gap-1 text-xs font-bold"
              title="Bật/Tắt gợi ý nhanh"
            >
              <Lightbulb className="w-4 h-4 text-yellow-300" />
              <span className="hidden sm:inline">Gợi ý</span>
            </button>
          </div>

          {/* Stepper bar */}
          <div className="flex gap-2">
            {selectedDay.questions.map((_, idx) => (
              <div
                key={idx}
                className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                  idx < currentQIndex 
                    ? 'bg-emerald-400' 
                    : idx === currentQIndex 
                    ? 'bg-white shadow-xs' 
                    : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          {/* Question Box */}
          <div className="text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-xs">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-snug">
              {activeQ.question}
            </h3>
            <button
              onClick={() => speak(activeQ.question)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 px-4 py-1.5 rounded-full transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" /> Nghe Examiner đọc câu hỏi
            </button>
          </div>

          {/* Expandable Quick Idea Assistant */}
          <AnimatePresence>
            {showIdeaDrawer && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 block mb-1">
                      Lược đồ tư duy (Công thức)
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {activeQ.ideaFormula.map((step, i) => (
                        <React.Fragment key={i}>
                          <span className="bg-white text-indigo-700 px-2 py-0.5 rounded font-semibold border border-indigo-100">
                            {step}
                          </span>
                          {i < activeQ.ideaFormula.length - 1 && <span className="text-gray-400">→</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500 block mb-1">
                      Mẫu câu bắt đầu nhanh
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeQ.starters.map((starter, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setManualText(prev => prev ? `${prev} ${starter}` : starter);
                            speak(starter);
                          }}
                          className="text-[11px] bg-white hover:bg-indigo-100/60 text-gray-700 px-2.5 py-1 rounded-md border border-gray-200 transition-colors italic cursor-pointer"
                          title="Nhấp để chèn câu này vào phần trả lời"
                        >
                          + {starter}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Recording & Input Console */}
          {!activeQuestionFeedback ? (
            <div className="space-y-6">
              {/* Mic & Waveform Center */}
              <div className="flex flex-col items-center justify-center p-6 rounded-3xl bg-gray-50 border border-gray-200 space-y-4">
                <div className="flex items-center gap-4">
                  {/* Big Record Button */}
                  <button
                    onClick={isListening ? stopRecording : startRecording}
                    disabled={isAiEvaluating}
                    className={`w-24 h-24 rounded-full flex flex-col items-center justify-center shadow-xl transition-all cursor-pointer ${
                      isListening
                        ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse scale-105 shadow-red-200'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 hover:scale-105 active:scale-95'
                    }`}
                  >
                    {isListening ? <MicOff className="w-8 h-8 mb-1" /> : <Mic className="w-8 h-8 mb-1" />}
                    <span className="text-[10px] font-black uppercase tracking-wider">
                      {isListening ? 'DỪNG' : 'NÓI'}
                    </span>
                  </button>
                </div>

                {/* Animated Waveform when speaking */}
                {isListening ? (
                  <div className="flex flex-col items-center space-y-2">
                    <div className="flex items-center gap-1 h-8">
                      {[40, 70, 100, 60, 90, 45, 80, 50, 95, 60].map((h, i) => (
                        <div
                          key={i}
                          className="w-1 bg-indigo-600 rounded-full animate-bounce"
                          style={{
                            height: `${h}%`,
                            animationDelay: `${i * 0.1}s`,
                            animationDuration: '0.6s'
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-red-600 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block" />
                      Đang thu âm: {formatTimer(speakingTimer)}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">
                    Nhấn nút <strong>NÓI</strong> để bắt đầu ghi âm và nhận diện giọng nói.
                  </p>
                )}

                {/* Audio Playback Player if user has recorded audio */}
                {recordedAudioUrl && !isListening && (
                  <div className="w-full max-w-md p-3.5 bg-white rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (!audioPlayerRef.current) return;
                          if (isPlayingAudio) {
                            audioPlayerRef.current.pause();
                            setIsPlayingAudio(false);
                          } else {
                            audioPlayerRef.current.play();
                            setIsPlayingAudio(true);
                          }
                        }}
                        className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 flex items-center justify-center transition-colors cursor-pointer"
                        title={isPlayingAudio ? 'Tạm dừng' : 'Nghe lại giọng nói của bạn'}
                      >
                        {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <div>
                        <p className="text-xs font-bold text-gray-800">Bản ghi âm của bạn</p>
                        <span className="text-[10px] text-gray-400">Kiểm tra phát âm âm cuối & ngữ điệu</span>
                      </div>
                    </div>

                    <audio 
                      ref={audioPlayerRef} 
                      src={recordedAudioUrl} 
                      onEnded={() => setIsPlayingAudio(false)} 
                      className="hidden" 
                    />

                    <a
                      href={recordedAudioUrl}
                      download={`Day-${selectedDay.day}-Q${currentQIndex + 1}.webm`}
                      className="p-2 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-gray-50 transition-colors"
                      title="Tải file ghi âm về máy (lưu vào folder My 30-Day Speaking Journey)"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </div>

              {/* Textarea for transcript / manual typing */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-gray-700">Nội dung câu trả lời (Speech-to-Text):</span>
                  <span className="text-gray-400">Có thể chỉnh sửa văn bản trước khi gửi chấm</span>
                </div>
                <textarea
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="Câu trả lời của bạn qua micro sẽ xuất hiện ở đây, hoặc bạn có thể nhập văn bản trực tiếp..."
                  rows={4}
                  className="w-full p-4 rounded-2xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm text-gray-800 placeholder:text-gray-400 transition-all outline-hidden resize-none leading-relaxed"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setManualText('');
                    setLiveTranscript('');
                    setRecordedAudioUrl(null);
                  }}
                  className="text-xs font-semibold text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                >
                  Xóa làm lại
                </button>

                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={isAiEvaluating || (!manualText.trim() && !liveTranscript.trim())}
                  className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold px-8 py-3.5 rounded-2xl shadow-md transition-all hover:scale-105 active:scale-95 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                >
                  {isAiEvaluating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> AI Examiner đang chấm điểm...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Xong & Nhận Đánh Giá từ AI
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            // AI Feedback Card
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-50 to-purple-50/50 border border-indigo-100 space-y-5">
                {/* Score Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-indigo-200">
                      {activeQuestionFeedback.score || 8.0}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-gray-900 text-base">Đánh giá từ AI Examiner</h4>
                      <p className="text-xs text-gray-500">IELTS Speaking Assessment</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                    Đạt yêu cầu ✨
                  </span>
                </div>

                {/* Overall Feedback */}
                <p className="text-xs md:text-sm text-gray-700 leading-relaxed font-medium bg-white p-4 rounded-2xl border border-indigo-100/60">
                  {activeQuestionFeedback.feedback.overall}
                </p>

                {/* 4 Pillars Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-white border border-gray-100 space-y-1">
                    <div className="flex justify-between items-center font-bold text-indigo-900">
                      <span>Ngữ pháp (Grammar)</span>
                      <span className="text-indigo-600">{activeQuestionFeedback.feedback.grammar.score}/10</span>
                    </div>
                    <p className="text-gray-600">{activeQuestionFeedback.feedback.grammar.notes || 'Cấu trúc câu phong phú và chính xác.'}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-gray-100 space-y-1">
                    <div className="flex justify-between items-center font-bold text-indigo-900">
                      <span>Từ vựng (Vocabulary)</span>
                      <span className="text-indigo-600">{activeQuestionFeedback.feedback.vocabulary.score}/10</span>
                    </div>
                    <p className="text-gray-600">{activeQuestionFeedback.feedback.vocabulary.notes || 'Vận dụng tốt các từ khóa trọng tâm.'}</p>
                  </div>
                </div>

                {/* Pronunciation & Ending Sounds Tip */}
                {activeQuestionFeedback.feedback.pronunciation_tip && (
                  <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold">Lưu ý phát âm & Ngữ điệu (Pronunciation):</strong>
                      <p>{activeQuestionFeedback.feedback.pronunciation_tip}</p>
                    </div>
                  </div>
                )}

                {/* Polished Band 8.0 Version */}
                <div className="p-4 rounded-2xl bg-white border border-indigo-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                      Phiên bản nâng cấp chuẩn IELTS Band 8.0:
                    </span>
                    <button
                      onClick={() => speak(activeQuestionFeedback.improvedVersion)}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer hover:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Nghe AI đọc mẫu
                    </button>
                  </div>
                  <p className="text-xs md:text-sm text-gray-800 italic leading-relaxed bg-indigo-50/30 p-3 rounded-xl border border-indigo-50">
                    "{activeQuestionFeedback.improvedVersion}"
                  </p>
                </div>
              </div>

              {/* Next Question / Finish Button */}
              <div className="flex justify-between items-center gap-4">
                <button
                  onClick={() => {
                    setActiveQuestionFeedback(null);
                    setLiveTranscript('');
                    setManualText('');
                  }}
                  className="text-xs font-bold text-gray-500 hover:text-indigo-600 cursor-pointer flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Luyện nói lại câu này
                </button>

                <button
                  onClick={handleProceed}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3.5 rounded-2xl shadow-md transition-all hover:scale-105 active:scale-95 text-sm flex items-center gap-2 cursor-pointer"
                >
                  {currentQIndex < totalQuestions - 1 ? (
                    <>Tiếp tục Câu {currentQIndex + 2} <ArrowRight className="w-4 h-4" /></>
                  ) : (
                    <>Hoàn thành Ngày {selectedDay.day}! 🎉</>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER: Day Summary & Celebration (Step 'summary')
  // -------------------------------------------------------------
  if (currentStep === 'summary' && selectedDay) {
    const stageColors = getStageColorClasses(selectedDay.stage);

    return (
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden max-w-3xl mx-auto p-6 md:p-8 space-y-6">
        <div className="text-center space-y-3">
          <div className="w-20 h-20 bg-gradient-to-tr from-emerald-400 to-teal-500 rounded-3xl flex items-center justify-center text-white mx-auto shadow-lg shadow-emerald-200">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full inline-block">
            Hoàn thành xuất sắc
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
            Ngày {selectedDay.day}: {selectedDay.title}
          </h2>
          <p className="text-xs md:text-sm text-gray-500 max-w-lg mx-auto">
            Bạn đã hoàn thành toàn bộ các câu hỏi speaking và làm chủ các từ khóa then chốt của ngày hôm nay.
          </p>
        </div>

        {/* Questions and Feedback Review */}
        <div className="space-y-4">
          <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600" /> Bản tổng hợp câu trả lời & Đánh giá:
          </h4>

          {selectedDay.questions.map((q, idx) => {
            const transcript = currentTranscripts[idx] || '';
            const feedback: any = currentFeedbacks[idx];

            return (
              <div key={idx} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h5 className="font-bold text-gray-900 text-sm">
                    Câu {idx + 1}: {q.question}
                  </h5>
                  <button
                    onClick={() => speak(q.question)}
                    className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-white rounded-xl border border-gray-100 text-xs text-gray-700 italic">
                  <strong>Câu trả lời của bạn:</strong> "{transcript || 'Không có bản ghi'}"
                </div>

                {feedback && (
                  <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 text-xs space-y-1">
                    <div className="flex items-center justify-between text-indigo-900 font-bold">
                      <span>Nhận xét AI:</span>
                      <span className="text-indigo-600">Điểm: {feedback.score || 8.0}/10</span>
                    </div>
                    <p className="text-gray-700">{feedback.feedback?.overall || feedback.feedback}</p>
                    {feedback.improvedVersion && (
                      <p className="text-indigo-800 font-medium italic pt-1 border-t border-indigo-100">
                        🌟 Bản nâng cấp: "{feedback.improvedVersion}"
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-3">
          <button
            onClick={() => setCurrentStep('dashboard')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs transition-colors cursor-pointer"
          >
            ← Về Dashboard thử thách
          </button>

          <button
            onClick={() => {
              if (selectedDay.day < 30) {
                const nextDay = speakingChallengeData.find(d => d.day === selectedDay.day + 1);
                if (nextDay) {
                  handleOpenDay(nextDay);
                }
              } else {
                setCurrentStep('dashboard');
              }
            }}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3 rounded-xl shadow-md transition-all hover:scale-105 active:scale-95 text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            {selectedDay.day < 30 ? (
              <>Học tiếp Ngày {selectedDay.day + 1} <ArrowRight className="w-4 h-4" /></>
            ) : (
              <>Tất cả 30 ngày đã hoàn thành! 🎉</>
            )}
          </button>
        </div>
      </div>
    );
  }

  return null;
};
