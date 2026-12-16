import { bossRoundProgress, lessonTaskTypes } from '@daily-chunk/core';
import { describe, expect, it } from 'vitest';

import { demoWords } from '../src/mocks/words';
import { seedFinishedLessons } from '../src/state/seed-finished-lessons';

const now = new Date('2026-12-16T10:00:00.000Z');

describe('seedFinishedLessons', () => {
  it('adds finished lessons with every section done, numbered after the existing ones', () => {
    const seeded = seedFinishedLessons([], demoWords, 4, now);

    expect(seeded.map((lesson) => lesson.number)).toEqual([1, 2, 3, 4]);
    for (const lesson of seeded) {
      expect(lesson.completedAt).not.toBeNull();
      expect(Object.keys(lesson.taskResults).sort()).toEqual(
        [...lessonTaskTypes].sort(),
      );
      expect(lesson.wordIds).toHaveLength(3);
    }
    expect(bossRoundProgress(seeded, []).lessonsDone).toBe(4);
  });

  it('continues the numbering and gives each lesson a different id', () => {
    const first = seedFinishedLessons([], demoWords, 2, now);
    const next = seedFinishedLessons(first, demoWords, 2, now);

    expect(next.map((lesson) => lesson.number)).toEqual([3, 4]);
    expect(new Set([...first, ...next].map((lesson) => lesson.id)).size).toBe(
      4,
    );
  });

  it('still adds lessons when there are no words yet', () => {
    const seeded = seedFinishedLessons([], [], 1, now);

    expect(seeded[0]?.wordIds).toEqual([]);
  });
});
