import type { ReviewLog } from '@daily-chunk/core';
import { describe, expect, it } from 'vitest';

import { toReviewLog, toReviewLogRow } from '../src/storage/review-log-row';

const log: ReviewLog = {
  id: 'review-word-de-gleis-lesson-2026-11-20T10:00:00.000Z',
  wordId: 'word-de-gleis',
  source: 'lesson',
  wasCorrect: true,
  stageBefore: 0,
  stageAfter: 1,
  reviewedAt: '2026-11-20T10:00:00.000Z',
};

describe('review log row', () => {
  it('turns a log into a row and back without losing anything', () => {
    expect(toReviewLog(toReviewLogRow(log))).toEqual(log);
  });

  it('keeps a wrong answer as false', () => {
    const wrong: ReviewLog = { ...log, wasCorrect: false, stageAfter: 1 };

    expect(toReviewLog(toReviewLogRow(wrong)).wasCorrect).toBe(false);
  });
});
