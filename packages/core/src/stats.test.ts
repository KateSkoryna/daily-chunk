import { describe, expect, it } from 'vitest';

import type { ReviewLog } from './review-log';
import type { Lesson } from './lesson';
import {
  accuracyByPartOfSpeech,
  accuracyBySection,
  articleAccuracy,
  learnedPerDay,
  learnedPerMonth,
  learnedPerWeek,
  strongest,
  weakest,
  wordsAnsweredIn,
  wordsByPartOfSpeech,
} from './stats';
import type { Word } from './word';

function log(
  wordId: string,
  reviewedAt: Date,
  wasCorrect = true,
  index = 0,
): ReviewLog {
  return {
    id: `log-${wordId}-${index}`,
    wordId,
    source: 'review',
    wasCorrect,
    stageBefore: 1,
    stageAfter: 2,
    reviewedAt: reviewedAt.toISOString(),
  };
}

const wednesday = new Date(2026, 11, 16, 15, 0);

function word(id: string, gender: Word['gender'], nextReviewAt: Date | null) {
  return {
    id,
    targetLanguage: 'de',
    lemma: id,
    partOfSpeech: 'noun',
    gender,
    sentence: '',
    sentenceTranslations: { en: '', ru: '' },
    translations: { en: '', ru: '' },
    reviewStage: 1,
    nextReviewAt: nextReviewAt?.toISOString() ?? null,
    learnedAt: null,
    createdAt: '2026-11-17T08:00:00Z',
    updatedAt: '2026-11-17T08:00:00Z',
  } satisfies Word;
}

describe('learnedPerDay', () => {
  it('has seven days, Monday first, and 0 for days without logs', () => {
    const bars = learnedPerDay([], wednesday);
    expect(bars).toHaveLength(7);
    expect(bars.every((bar) => bar.count === 0)).toBe(true);
    expect(bars.map((bar) => bar.isCurrent)).toEqual([
      false,
      false,
      true,
      false,
      false,
      false,
      false,
    ]);
  });

  it('counts a log just after midnight for the new day', () => {
    const bars = learnedPerDay(
      [
        log('a', new Date(2026, 11, 15, 23, 59)),
        log('b', new Date(2026, 11, 16, 0, 1)),
      ],
      wednesday,
    );
    expect(bars.map((bar) => bar.count)).toEqual([0, 1, 1, 0, 0, 0, 0]);
  });

  it('counts a word once a day however many times it was answered', () => {
    const bars = learnedPerDay(
      [
        log('a', new Date(2026, 11, 16, 9, 0), true, 1),
        log('a', new Date(2026, 11, 16, 18, 0), false, 2),
        log('b', new Date(2026, 11, 16, 18, 5)),
      ],
      wednesday,
    );
    expect(bars[2]!.count).toBe(2);
  });

  it('ignores logs from other weeks', () => {
    const bars = learnedPerDay(
      [log('a', new Date(2026, 11, 13, 12, 0))],
      wednesday,
    );
    expect(bars.every((bar) => bar.count === 0)).toBe(true);
  });
});

describe('learnedPerWeek', () => {
  it('splits the current month into weeks, Monday to Sunday, clipped to the month', () => {
    const bars = learnedPerWeek(
      [
        log('a', new Date(2026, 11, 1, 9, 0)),
        log('b', new Date(2026, 11, 6, 9, 0)),
        log('c', new Date(2026, 11, 7, 9, 0)),
        log('d', new Date(2026, 11, 16, 9, 0)),
        log('e', new Date(2026, 11, 14, 9, 0)),
        log('f', new Date(2026, 10, 30, 9, 0)),
      ],
      wednesday,
    );
    expect(bars.map((bar) => bar.count)).toEqual([2, 1, 2, 0, 0]);
    expect(bars.map((bar) => bar.isCurrent)).toEqual([
      false,
      false,
      true,
      false,
      false,
    ]);
  });

  it('counts a word again in each week it was practised', () => {
    const bars = learnedPerWeek(
      [
        log('a', new Date(2026, 11, 16, 9, 0)),
        log('a', new Date(2026, 11, 9, 9, 0)),
      ],
      wednesday,
    );
    expect(bars[1]!.count).toBe(1);
    expect(bars[2]!.count).toBe(1);
  });

  it('starts a month on a Monday with a full first week', () => {
    const bars = learnedPerWeek([], new Date(2026, 5, 10));
    expect(bars).toHaveLength(5);
  });
});

describe('learnedPerMonth', () => {
  it('has the twelve months of this year, the current one marked', () => {
    const bars = learnedPerMonth(
      [
        log('a', new Date(2026, 11, 16, 9, 0)),
        log('b', new Date(2026, 11, 1, 0, 1)),
        log('c', new Date(2026, 10, 30, 23, 59)),
        log('d', new Date(2026, 0, 5, 9, 0)),
        log('e', new Date(2025, 11, 20, 9, 0)),
      ],
      wednesday,
    );
    expect(bars.map((bar) => bar.count)).toEqual([
      1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2,
    ]);
    expect(bars.map((bar) => bar.isCurrent).indexOf(true)).toBe(11);
  });
});

describe('articleAccuracy', () => {
  const words = [
    word('der', 'masc', null),
    word('die', 'fem', null),
    word('das', 'neut', null),
    word('plural', 'plural', null),
  ];

  it('gives the share of right answers for each gender', () => {
    const now = new Date(2026, 11, 16, 9, 0);
    const accuracy = articleAccuracy(
      [
        log('der', now, true, 1),
        log('der', now, true, 2),
        log('die', now, true, 3),
        log('die', now, false, 4),
        log('das', now, false, 5),
        log('plural', now, false, 6),
      ],
      words,
    );
    expect(accuracy.map(({ key, percent }) => [key, percent])).toEqual([
      ['masc', 100],
      ['fem', 50],
      ['neut', 0],
      ['plural', 0],
    ]);
  });

  it('has no percent for a gender without answers', () => {
    expect(
      articleAccuracy([], words).every((entry) => entry.percent === undefined),
    ).toBe(true);
  });
});

describe('accuracyByPartOfSpeech', () => {
  const verb = {
    ...word('gehen', undefined, null),
    partOfSpeech: 'verb',
  } as Word;
  const words = [word('Tisch', 'masc', null), verb];
  const now = new Date(2026, 11, 16, 9, 0);

  it('lists the parts of speech that have answers, in the usual order', () => {
    const accuracy = accuracyByPartOfSpeech(
      [
        log('gehen', now, false, 1),
        log('Tisch', now, true, 2),
        log('Tisch', now, false, 3),
      ],
      words,
    );
    expect(
      accuracy
        .filter((entry) => entry.total > 0)
        .map(({ key, percent }) => [key, percent]),
    ).toEqual([
      ['noun', 50],
      ['verb', 0],
    ]);
  });

  it('keeps the parts of speech without answers, with no percent', () => {
    const accuracy = accuracyByPartOfSpeech([], words);
    expect(accuracy).toHaveLength(10);
    expect(accuracy.every((entry) => entry.percent === undefined)).toBe(true);
  });
});

describe('accuracyBySection', () => {
  const lesson = (taskResults: Lesson['taskResults']): Lesson => ({
    id: 'lesson',
    number: 1,
    wordIds: [],
    taskResults,
    xpEarned: 0,
    startedAt: null,
    lastOpenedAt: null,
    completedAt: null,
  });

  it('adds up the answers of every lesson for each section', () => {
    const accuracy = accuracyBySection([
      lesson({
        answer: { correct: 2, total: 3 },
        translate: { correct: 1, total: 3 },
      }),
      lesson({ answer: { correct: 3, total: 3 } }),
    ]);
    expect(
      accuracy
        .filter((entry) => entry.total > 0)
        .map(({ key, percent }) => [key, percent]),
    ).toEqual([
      ['answer', 83],
      ['translate', 33],
    ]);
  });

  it('keeps the sections without answers, with no percent', () => {
    const accuracy = accuracyBySection([lesson({})]);
    expect(accuracy).toHaveLength(7);
    expect(accuracy.every((entry) => entry.percent === undefined)).toBe(true);
  });
});

describe('weakest', () => {
  const entry = (key: string, percent?: number) => ({
    key,
    correct: 0,
    total: percent === undefined ? 0 : 1,
    percent,
  });

  it('is the entry with the lowest percent', () => {
    expect(weakest([entry('a', 91), entry('b', 84), entry('c', 62)])).toBe('c');
  });

  it('takes the first entry on a tie', () => {
    expect(weakest([entry('a', 80), entry('b', 60), entry('c', 60)])).toBe('b');
  });

  it('skips entries without answers', () => {
    expect(weakest([entry('a'), entry('b', 90), entry('c')])).toBe('b');
  });

  it('is undefined when nothing was answered', () => {
    expect(weakest([entry('a'), entry('b')])).toBeUndefined();
  });
});

describe('strongest', () => {
  const entry = (key: string, percent?: number) => ({
    key,
    correct: 0,
    total: percent === undefined ? 0 : 1,
    percent,
  });

  it('is the entry with the highest percent', () => {
    expect(strongest([entry('a', 62), entry('b', 91), entry('c', 84)])).toBe(
      'b',
    );
  });

  it('takes the first entry on a tie and skips those without answers', () => {
    expect(strongest([entry('a'), entry('b', 80), entry('c', 80)])).toBe('b');
  });

  it('is undefined when nothing was answered', () => {
    expect(strongest([entry('a'), entry('b')])).toBeUndefined();
  });
});

describe('wordsByPartOfSpeech', () => {
  it('counts the words of every part of speech, also the empty ones', () => {
    const verb = {
      ...word('gehen', undefined, null),
      partOfSpeech: 'verb',
    } as Word;
    const counts = wordsByPartOfSpeech([
      word('Tisch', 'masc', null),
      word('Stuhl', 'masc', null),
      verb,
    ]);
    expect(counts).toHaveLength(10);
    expect(counts.find((entry) => entry.key === 'noun')?.count).toBe(2);
    expect(counts.find((entry) => entry.key === 'verb')?.count).toBe(1);
    expect(counts.find((entry) => entry.key === 'adverb')?.count).toBe(0);
  });
});

describe('wordsAnsweredIn', () => {
  const logs = [
    log('a', new Date(2026, 11, 14, 9, 0)),
    log('a', new Date(2026, 11, 15, 9, 0)),
    log('a', new Date(2026, 11, 2, 9, 0)),
    log('b', new Date(2026, 11, 2, 9, 0)),
    log('c', new Date(2026, 2, 2, 9, 0)),
  ];

  it('counts each word once in the whole period', () => {
    expect(wordsAnsweredIn(logs, 'week', wednesday)).toBe(1);
    expect(wordsAnsweredIn(logs, 'month', wednesday)).toBe(2);
    expect(wordsAnsweredIn(logs, 'year', wednesday)).toBe(3);
  });
});

describe('accuracy and lesson answers', () => {
  it('leaves out lesson answers, which are always saved as correct', () => {
    const words = [word('Tisch', 'masc', null)];
    const logs: ReviewLog[] = [
      { ...log('Tisch', wednesday), source: 'lesson' },
      { ...log('Tisch', wednesday), wasCorrect: false },
    ];

    expect(articleAccuracy(logs, words)[0]!.percent).toBe(0);
    expect(accuracyByPartOfSpeech(logs, words)[0]!.percent).toBe(0);
  });
});
