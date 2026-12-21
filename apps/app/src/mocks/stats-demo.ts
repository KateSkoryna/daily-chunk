import type { Lesson, ReviewLog, Word } from '@daily-chunk/core';

export const statsDemoNow = new Date(2026, 11, 16, 15, 0);

function demoWord(
  id: string,
  partOfSpeech: Word['partOfSpeech'],
  gender?: Word['gender'],
  isLearned = false,
): Word {
  return {
    id,
    targetLanguage: 'de',
    lemma: id,
    partOfSpeech,
    gender,
    sentence: '',
    sentenceTranslations: { en: '', ru: '' },
    translations: { en: '', ru: '' },
    reviewStage: isLearned ? 5 : 2,
    nextReviewAt: isLearned ? null : new Date(2026, 11, 17, 9).toISOString(),
    learnedAt: isLearned ? new Date(2026, 11, 1).toISOString() : null,
    createdAt: new Date(2026, 10, 1).toISOString(),
    updatedAt: new Date(2026, 10, 1).toISOString(),
  };
}

export const statsDemoWords: Word[] = [
  demoWord('Kühlschrank', 'noun', 'masc'),
  demoWord('Tisch', 'noun', 'masc', true),
  demoWord('Fahrkarte', 'noun', 'fem'),
  demoWord('Straße', 'noun', 'fem', true),
  demoWord('Gleis', 'noun', 'neut'),
  demoWord('Eltern', 'noun', 'plural'),
  demoWord('gehen', 'verb'),
  demoWord('kaufen', 'verb', undefined, true),
  demoWord('schnell', 'adjective'),
];

const days = [
  new Date(2026, 11, 14),
  new Date(2026, 11, 15),
  new Date(2026, 11, 16),
  new Date(2026, 11, 10),
  new Date(2026, 11, 9),
  new Date(2026, 11, 2),
  new Date(2026, 10, 25),
];

const hours = [9, 19, 13, 21];

const answerCounts: [string, number, number][] = [
  ['Kühlschrank', 5, 1],
  ['Tisch', 4, 0],
  ['Fahrkarte', 3, 1],
  ['Straße', 1, 1],
  ['Gleis', 2, 4],
  ['Eltern', 1, 1],
  ['gehen', 3, 2],
  ['kaufen', 2, 0],
  ['schnell', 1, 3],
];

export const statsDemoReviewLogs: ReviewLog[] = answerCounts.flatMap(
  ([wordId, right, wrong]) =>
    Array.from({ length: right + wrong }, (_, index) => ({
      id: `demo-${wordId}-${index}`,
      wordId,
      source: 'review' as const,
      wasCorrect: index < right,
      stageBefore: 1 as const,
      stageAfter: 2 as const,
      reviewedAt: new Date(
        days[index % days.length]!.getTime() +
          hours[index % hours.length]! * 60 * 60 * 1000,
      ).toISOString(),
    })),
);

export const statsDemoLessons: Lesson[] = [
  {
    id: 'lesson-1',
    number: 1,
    wordIds: [],
    taskResults: {
      read: { correct: 5, total: 5 },
      answer: { correct: 8, total: 10 },
      'gap-fill': { correct: 3, total: 9 },
      translate: { correct: 6, total: 9 },
    },
    xpEarned: 40,
    startedAt: null,
    lastOpenedAt: null,
    completedAt: new Date(2026, 11, 10).toISOString(),
  },
];

export const statsDemoPracticeTime = { totalMinutes: 74 };
