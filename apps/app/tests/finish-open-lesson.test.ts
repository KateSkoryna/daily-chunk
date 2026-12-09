import type { Lesson, TaskResult } from '@daily-chunk/core';
import { lessonTaskTypes } from '@daily-chunk/core';
import { describe, expect, it, vi } from 'vitest';

import type { AppState } from '../src/state/app-store';
import { finishOpenLesson } from '../src/state/finish-open-lesson';

const right: TaskResult = { correct: 1, total: 1 };

function createLesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: 'lesson-1',
    number: 1,
    wordIds: ['word-de-gleis'],
    taskResults: {},
    xpEarned: 0,
    startedAt: '2026-11-20T10:00:00.000Z',
    lastOpenedAt: null,
    completedAt: null,
    ...overrides,
  };
}

function createFinisher(lessons: Lesson[]) {
  const finishSection = vi.fn<AppState['finishSection']>(async (task) => task);
  const leaveSectionReward = vi.fn();
  return {
    finishSection,
    leaveSectionReward,
    getState: () => ({ lessons, finishSection, leaveSectionReward }),
  };
}

describe('finishOpenLesson', () => {
  it('finishes every section of the open lesson as all right, then leaves the reward', async () => {
    const finisher = createFinisher([createLesson()]);

    expect(await finishOpenLesson(finisher.getState)).toBe(true);

    expect(finisher.finishSection.mock.calls).toEqual(
      lessonTaskTypes.map((task) => [task, right]),
    );
    expect(finisher.leaveSectionReward).toHaveBeenCalledTimes(1);
  });

  it('finishes only the sections that are still open', async () => {
    const finisher = createFinisher([
      createLesson({
        taskResults: { flashcards: right, crossword: right, listen: right },
      }),
    ]);

    await finishOpenLesson(finisher.getState);

    expect(finisher.finishSection.mock.calls.map(([task]) => task)).toEqual([
      'read',
      'answer',
      'gap-fill',
      'translate',
    ]);
  });

  it('does nothing when there is no open lesson', async () => {
    const finished = createLesson({
      completedAt: '2026-11-20T11:00:00.000Z',
      taskResults: Object.fromEntries(
        lessonTaskTypes.map((task) => [task, right]),
      ),
    });
    const finisher = createFinisher([finished]);

    expect(await finishOpenLesson(finisher.getState)).toBe(false);

    expect(finisher.finishSection).not.toHaveBeenCalled();
    expect(finisher.leaveSectionReward).not.toHaveBeenCalled();
  });
});
