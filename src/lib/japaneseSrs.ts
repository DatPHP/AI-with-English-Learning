import type { JpVocabulary } from '../types/japanese';

export type Sm2Quality = 0 | 1 | 2 | 3 | 4 | 5;

export interface Sm2ReviewOutcome {
  interval: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: string;
  masteryLevel: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Standard SM-2 spaced repetition algorithm adapted for JLPT vocabulary retention.
 * Quality mapping:
 *   0-2: Again / Forgot (reset repetitions, increment lapses, review soon)
 *   3: Hard (smaller step, mild ease decay)
 *   4: Good (standard SM-2 expansion)
 *   5: Easy (accelerated interval + ease bonus)
 */
export function calculateNextSm2Review(
  item: Pick<JpVocabulary, 'interval' | 'easeFactor' | 'repetitions' | 'lapses' | 'masteryLevel'>,
  quality: Sm2Quality,
  now: Date = new Date()
): Sm2ReviewOutcome {
  const q = Math.max(0, Math.min(5, Math.round(quality))) as Sm2Quality;
  let interval = Number.isFinite(item.interval) ? Math.max(0, item.interval) : 0;
  let easeFactor = Number.isFinite(item.easeFactor) ? Math.max(1.3, item.easeFactor) : 2.5;
  let repetitions = Number.isFinite(item.repetitions) ? Math.max(0, Math.round(item.repetitions)) : 0;
  let lapses = Number.isFinite(item.lapses) ? Math.max(0, Math.round(item.lapses)) : 0;

  if (q < 3) {
    repetitions = 0;
    lapses += 1;
    interval = q <= 1 ? 0 : 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else {
    if (repetitions === 0) {
      interval = q === 5 ? 4 : q === 4 ? 1 : 1;
    } else if (repetitions === 1) {
      interval = q === 5 ? 10 : q === 4 ? 6 : 3;
    } else {
      const multiplier = q === 5 ? easeFactor * 1.3 : q === 3 ? Math.max(1.15, easeFactor * 0.85) : easeFactor;
      interval = Math.max(1, Math.round(interval * multiplier));
    }
    repetitions += 1;
    const efDelta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
    easeFactor = Math.max(1.3, Math.min(5.0, Number((easeFactor + efDelta).toFixed(2))));
  }

  // Cap interval to keep rules happy and practical (~5 years max)
  interval = Math.min(1825, interval);

  const nextMs = interval === 0 ? now.getTime() + 10 * 60 * 1000 : now.getTime() + interval * DAY_MS;
  const nextReviewAt = new Date(nextMs).toISOString();

  // Compute intuitive mastery score 0-100
  const baseMastery = Math.min(70, repetitions * 18);
  const intervalBonus = Math.min(30, Math.round(Math.log2(interval + 1) * 6));
  const penalty = q < 3 ? 18 : 0;
  const prevMastery = Number.isFinite(item.masteryLevel) ? item.masteryLevel : 0;
  const masteryLevel = Math.max(
    0,
    Math.min(100, q < 3 ? Math.max(5, prevMastery - penalty) : Math.max(prevMastery + 5, baseMastery + intervalBonus))
  );

  return {
    interval,
    easeFactor,
    repetitions,
    lapses,
    nextReviewAt,
    masteryLevel,
  };
}

export function getDueWords(vocabList: JpVocabulary[], now: Date = new Date()): JpVocabulary[] {
  const nowMs = now.getTime();
  return vocabList
    .filter((v) => {
      if (!v.nextReviewAt) return true;
      const dueMs = Date.parse(v.nextReviewAt);
      return Number.isNaN(dueMs) || dueMs <= nowMs;
    })
    .sort((a, b) => {
      const aMs = Date.parse(a.nextReviewAt || '') || 0;
      const bMs = Date.parse(b.nextReviewAt || '') || 0;
      return aMs - bMs;
    });
}

export function computeRetentionStats(vocabList: JpVocabulary[], now: Date = new Date()) {
  const total = vocabList.length;
  const dueCount = getDueWords(vocabList, now).length;
  const masteredCount = vocabList.filter((v) => v.masteryLevel >= 80).length;
  const learningCount = vocabList.filter((v) => v.masteryLevel > 0 && v.masteryLevel < 80).length;
  const newCount = vocabList.filter((v) => (v.repetitions || 0) === 0 && v.masteryLevel === 0).length;
  const avgMastery =
    total === 0 ? 0 : Math.round(vocabList.reduce((acc, v) => acc + (v.masteryLevel || 0), 0) / total);

  return {
    total,
    dueCount,
    masteredCount,
    learningCount,
    newCount,
    avgMastery,
  };
}
