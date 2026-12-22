export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2';

export type PitchAccentType = 'heiban' | 'atamadaka' | 'nakadaka' | 'odaka' | 'unknown';

export type JpRelationType =
  | 'shared_kanji'
  | 'shared_hanviet'
  | 'synonym'
  | 'antonym'
  | 'topic_cluster'
  | 'transitivity_pair'
  | 'collocation';

export type JpVisualMotif =
  | 'food'
  | 'transit'
  | 'work'
  | 'study'
  | 'nature'
  | 'home'
  | 'emotion'
  | 'city'
  | 'culture'
  | 'shopping'
  | 'health'
  | 'time';

export type JpTab =
  | 'overview'
  | 'n5_20days'
  | 'vocabulary'
  | 'graph'
  | 'kanji'
  | 'grammar';

export interface JpPitchMora {
  mora: string;
  pitch: 'H' | 'L';
}

export interface JpPitchAccent {
  pattern: number; // 0 = Heiban, 1 = Atamadaka, 2..n-1 = Nakadaka, n = Odaka
  type: PitchAccentType;
  labelVi: string;
  morae: JpPitchMora[];
}

export interface JpFuriganaToken {
  surface: string;
  reading?: string;
}

export interface JpExampleSentence {
  japanese: string;
  tokens?: JpFuriganaToken[];
  romaji: string;
  vietnamese: string;
  context?: string;
}

export interface JpVisualScene {
  motif: JpVisualMotif;
  palette: {
    bgFrom: string;
    bgTo: string;
    accent: string;
    ink: string;
    surface: string;
  };
  setting: string;
  mood: string;
  elements: string[];
  captionVi: string;
  hanVietVisualCue?: string;
}

export interface JpVocabulary {
  id: string;
  userId: string;
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  hanViet: string;
  jlptLevel: JlptLevel;
  partOfSpeech: string;
  category: string;
  pitchAccent: JpPitchAccent;
  tokens: JpFuriganaToken[];
  kanjiList: string[];
  examples: JpExampleSentence[];
  mnemonicStory: string;
  visualScene: JpVisualScene;
  imageUrl?: string;
  imageKey?: string;
  notes?: string;
  tags?: string[];
  // SM-2 spaced repetition state
  interval: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: string;
  masteryLevel: number; // 0-100
  createdAt: string;
  updatedAt: string;
}

export interface JpKanjiCompound {
  word: string;
  reading: string;
  meaning: string;
}

export interface JpKanji {
  id: string;
  userId: string;
  character: string;
  hanViet: string;
  meaning: string;
  onyomi: string[];
  kunyomi: string[];
  radicals: string;
  strokeCount: number;
  jlptLevel: JlptLevel;
  mnemonic: string;
  compounds: JpKanjiCompound[];
  masteryLevel: number;
  createdAt: string;
  updatedAt?: string;
}

export interface JpGrammarLesson {
  id: string;
  userId: string;
  title: string;
  pattern: string;
  jlptLevel: JlptLevel;
  meaning: string;
  formation: string;
  nuance: string;
  register: string;
  examples: JpExampleSentence[];
  commonMistakes: string[];
  isCompleted: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface JpWordLink {
  id: string;
  userId: string;
  sourceWordId: string;
  targetWordId: string;
  sourceWord: string;
  targetWord: string;
  relationType: JpRelationType;
  label: string;
  strength: number; // 0.1 - 1.0
  createdAt: string;
}

export interface JpGrammarIssue {
  original: string;
  suggestion: string;
  type: 'particle' | 'conjugation' | 'register' | 'vocabulary' | 'word_order';
  explanationVi: string;
}

export interface JpGrammarReview {
  id: string;
  userId: string;
  grammarPattern: string;
  userSentence: string;
  correctedSentence: string;
  correctedTokens?: JpFuriganaToken[];
  register: 'casual' | 'polite' | 'keigo' | 'written';
  score: number; // 0-100
  particleIssues: JpGrammarIssue[];
  conjugationIssues: JpGrammarIssue[];
  explanationVi: string;
  naturalAlternative?: string;
  jlptLevel: JlptLevel;
  createdAt: string;
}

export interface JpAgentMemory {
  userId: string;
  streakDays: number;
  lastStudyDate: string;
  dailyReviewCount: number;
  totalReviews: number;
  masteredCount: number;
  weakGrammarTags: string[];
  insights: string[];
  updatedAt: string;
}

export interface JpGrammarDrill {
  questionVi: string;
  promptJapanese: string;
  type: 'fill_blank' | 'error_fix' | 'translation';
  options?: string[];
  answer: string;
  answerReading?: string;
  explanationVi: string;
  grammarPattern: string;
  jlptLevel: JlptLevel;
}

export interface JpMemoryAgentResult {
  mnemonicStory: string;
  hanVietBridge: string;
  suggestedLinks: Array<{
    targetWord: string;
    relationType: JpRelationType;
    label: string;
    strength: number;
    reasonVi: string;
  }>;
  recommendedNextWords: Array<{
    word: string;
    reading: string;
    meaning: string;
    hanViet: string;
    jlptLevel: JlptLevel;
    reasonVi: string;
  }>;
  studyPlanTip: string;
}

export interface JpGrammarReviewResult {
  score: number;
  isNatural: boolean;
  register: 'casual' | 'polite' | 'keigo' | 'written';
  correctedSentence: string;
  correctedTokens: JpFuriganaToken[];
  naturalAlternative: string;
  particleIssues: JpGrammarIssue[];
  conjugationIssues: JpGrammarIssue[];
  explanationVi: string;
  studyTipVi: string;
}

export interface JpAnalyzeResult {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  hanViet: string;
  jlptLevel: JlptLevel;
  partOfSpeech: string;
  category: string;
  pitchPattern: number;
  tokens: JpFuriganaToken[];
  kanjiBreakdown: Array<{
    character: string;
    hanViet: string;
    meaning: string;
    onyomi: string[];
    kunyomi: string[];
    radicals: string;
    strokeCount: number;
    mnemonic: string;
    compounds: JpKanjiCompound[];
  }>;
  examples: JpExampleSentence[];
  mnemonicStory: string;
  relatedWords: Array<{
    word: string;
    reading: string;
    meaning: string;
    relationType: JpRelationType;
    label: string;
  }>;
  visualScene: JpVisualScene;
}
