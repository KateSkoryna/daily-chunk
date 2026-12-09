import { scheduleAfterAnswer } from './srs';
import type { ReviewStage, Word } from './word';

export type ReviewSource = 'lesson' | 'review' | 'boss';

export type ReviewLog = {
  id: string;
  wordId: string;
  source: ReviewSource;
  wasCorrect: boolean;
  stageBefore: ReviewStage;
  stageAfter: ReviewStage;
  reviewedAt: string;
};

export function createReviewLog(
  word: Word,
  wasCorrect: boolean,
  source: ReviewSource,
  now: Date,
): ReviewLog {
  const reviewedAt = now.toISOString();
  return {
    id: `review-${word.id}-${source}-${reviewedAt}`,
    wordId: word.id,
    source,
    wasCorrect,
    stageBefore: word.reviewStage,
    stageAfter: scheduleAfterAnswer(word.reviewStage, wasCorrect, now)
      .reviewStage,
    reviewedAt,
  };
}
