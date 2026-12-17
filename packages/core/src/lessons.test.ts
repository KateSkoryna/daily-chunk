import { describe, expect, it } from 'vitest';

import type { BossRound } from './boss';
import type { Lesson } from './lesson';
import {
  bossRoundProgress,
  currentLesson,
  finishedLessons,
  nextOpenedAt,
  totalXp,
  unfinishedLessons,
  wordsForLesson,
} from './lessons';
import type { Word } from './word';

function lesson(number: number, changes: Partial<Lesson> = {}): Lesson {
  return {
    id: `lesson-${number}`,
    number,
    wordIds: [],
    taskResults: {},
    xpEarned: 40,
    startedAt: `2026-11-0${number}T10:00:00.000Z`,
    lastOpenedAt: null,
    completedAt: null,
    ...changes,
  };
}
const finished = { completedAt: '2026-11-20T10:00:00.000Z' };

describe('bossRoundProgress', () => {
  it('counts the finished lessons towards the 5 of a boss round', () => {
    expect(bossRoundProgress([], [])).toEqual({
      lessonsDone: 0,
      lessonsTotal: 5,
    });
    expect(
      bossRoundProgress(
        [lesson(1, finished), lesson(2), lesson(3, finished)],
        [],
      ),
    ).toEqual({ lessonsDone: 2, lessonsTotal: 5 });
  });

  it('stops at 5 until the boss round is played', () => {
    const lessons = [1, 2, 3, 4, 5, 6, 7].map((number) =>
      lesson(number, finished),
    );
    expect(bossRoundProgress(lessons, []).lessonsDone).toBe(5);
  });

  it('does not start again after a passed repeat of an old round', () => {
    const lessons = [1, 2, 3, 4, 5].map((number) => lesson(number, finished));
    const repeat: BossRound = {
      id: 'boss-repeat',
      lessonIds: [],
      passed: true,
      xpEarned: 0,
      finishedAt: '2026-11-21T10:00:00.000Z',
      isRepeat: true,
    };

    expect(bossRoundProgress(lessons, [repeat]).lessonsDone).toBe(5);
  });

  it('leaves the lessons of a passed round out, but not of a failed one', () => {
    const lessons = [1, 2, 3, 4, 5].map((number) => lesson(number, finished));
    const round = (passed: boolean, finishedAt: string): BossRound => ({
      id: `boss-${finishedAt}`,
      lessonIds: lessons.map((found) => found.id),
      passed,
      xpEarned: 0,
      finishedAt,
    });
    expect(
      bossRoundProgress(lessons, [round(false, '2026-11-21T10:00:00.000Z')])
        .lessonsDone,
    ).toBe(5);
    expect(
      bossRoundProgress(lessons, [round(true, '2026-11-21T10:00:00.000Z')])
        .lessonsDone,
    ).toBe(0);
    expect(
      bossRoundProgress(
        [...lessons, lesson(6, { completedAt: '2026-11-22T10:00:00.000Z' })],
        [round(true, '2026-11-21T10:00:00.000Z')],
      ).lessonsDone,
    ).toBe(1);
  });
});

describe('totalXp with boss rounds', () => {
  it('adds the XP of every boss round, passed or failed', () => {
    const round = (xpEarned: number, passed: boolean): BossRound => ({
      id: `boss-${xpEarned}`,
      lessonIds: [],
      passed,
      xpEarned,
      finishedAt: '2026-11-21T10:00:00.000Z',
    });

    expect(
      totalXp(
        [lesson(1, { ...finished, xpEarned: 100 })],
        [round(120, true), round(30, false)],
      ),
    ).toBe(250);
  });
});

describe('totalXp', () => {
  it('counts finished lessons only', () => {
    expect(totalXp([])).toBe(0);
    expect(
      totalXp([
        lesson(1, { ...finished, xpEarned: 240 }),
        lesson(2),
        lesson(3, { ...finished, xpEarned: 300 }),
      ]),
    ).toBe(540);
  });
});

describe('the unfinished lessons', () => {
  it('come with the last opened one first', () => {
    const lessons = [
      lesson(1, { lastOpenedAt: '2026-11-09T10:00:00.000Z' }),
      lesson(2),
      lesson(3),
      lesson(4, finished),
    ];

    expect(unfinishedLessons(lessons).map(({ number }) => number)).toEqual([
      1, 3, 2,
    ]);
    expect(currentLesson(lessons)?.number).toBe(1);
  });

  it('have no current lesson when every lesson is finished', () => {
    expect(currentLesson([lesson(1, finished)])).toBeUndefined();
  });
});

describe('wordsForLesson', () => {
  const words = ['a', 'b', 'c'].map((id) => ({
    id,
    reviewStage: id === 'c' ? 1 : 0,
    learnedAt: null,
  })) as Word[];
  const ids = (typed: string[]) =>
    wordsForLesson(words, [lesson(1, { wordIds: ['a'] })], typed).map(
      (word) => word.id,
    );

  it('takes the typed words that are still new', () => {
    expect(ids(['a', 'c'])).toEqual(['a']);
  });

  it('leaves out words of unfinished lessons when nothing was typed', () => {
    expect(ids([])).toEqual(['b']);
  });
});

describe('nextOpenedAt', () => {
  const now = new Date('2026-11-20T10:00:00.000Z');

  it('is now when every lesson was opened earlier', () => {
    expect(nextOpenedAt([lesson(1), lesson(2)], now)).toBe(
      '2026-11-20T10:00:00.000Z',
    );
  });

  it('comes after the newest lesson when the clock went back', () => {
    const later = lesson(1, { lastOpenedAt: '2026-11-25T10:00:00.000Z' });
    expect(nextOpenedAt([later], now)).toBe('2026-11-25T10:00:00.001Z');
    expect(
      currentLesson([
        later,
        lesson(2, { lastOpenedAt: nextOpenedAt([later], now) }),
      ])?.id,
    ).toBe('lesson-2');
  });
});

describe('finishedLessons', () => {
  it('lists only finished lessons, the newest first', () => {
    const lessons = [
      lesson(1, { completedAt: '2026-11-02T10:00:00.000Z' }),
      lesson(2),
      lesson(3, { completedAt: '2026-11-05T10:00:00.000Z' }),
    ];
    expect(finishedLessons(lessons).map(({ number }) => number)).toEqual([
      3, 1,
    ]);
  });
});
