import { describe, expect, it } from 'vitest';

import { createReviewLog } from './review-log';
import type { Word } from './word';

const now = new Date('2026-11-20T10:00:00.000Z');

const word: Word = {
  id: 'word-de-bahnhof',
  targetLanguage: 'de',
  lemma: 'Bahnhof',
  partOfSpeech: 'noun',
  gender: 'masc',
  sentence: 'Der Bahnhof ist weit.',
  sentenceTranslations: { en: 'The station is far.' },
  translations: { en: 'station' },
  reviewStage: 2,
  nextReviewAt: '2026-11-20T10:00:00.000Z',
  learnedAt: null,
  createdAt: '2026-11-01T10:00:00.000Z',
  updatedAt: '2026-11-01T10:00:00.000Z',
};

describe('createReviewLog', () => {
  it('moves a correct answer up one stage', () => {
    expect(createReviewLog(word, true, 'review', now)).toEqual({
      id: 'review-word-de-bahnhof-review-2026-11-20T10:00:00.000Z',
      wordId: 'word-de-bahnhof',
      source: 'review',
      wasCorrect: true,
      stageBefore: 2,
      stageAfter: 3,
      reviewedAt: '2026-11-20T10:00:00.000Z',
    });
  });

  it('keeps the stage after a wrong answer', () => {
    expect(createReviewLog(word, false, 'boss', now)).toMatchObject({
      source: 'boss',
      wasCorrect: false,
      stageBefore: 2,
      stageAfter: 2,
    });
  });

  it('logs a new word finishing its first lesson as stage 0 to 1', () => {
    expect(
      createReviewLog({ ...word, reviewStage: 0 }, true, 'lesson', now),
    ).toMatchObject({ source: 'lesson', stageBefore: 0, stageAfter: 1 });
  });

  it('keeps the last stage when the 21 day review is answered right', () => {
    expect(
      createReviewLog({ ...word, reviewStage: 5 }, true, 'review', now),
    ).toMatchObject({ stageBefore: 5, stageAfter: 5 });
  });
});
