import { describe, expect, it } from 'vitest';

import type { Lesson } from './lesson';
import { addWordsToLesson, startLesson } from './start-lesson';
import type { Word } from './word';

const now = new Date('2026-11-20T10:00:00.000Z');
const words = [{ id: 'word-a' }, { id: 'word-b' }, { id: 'word-c' }] as Word[];
const manyWords = Array.from({ length: 7 }, (_, index) => ({
  id: `word-${index}`,
})) as Word[];

const finishedLesson: Lesson = {
  id: 'lesson-4',
  number: 4,
  wordIds: ['word-x'],
  taskResults: {},
  xpEarned: 240,
  startedAt: '2026-11-19T10:00:00.000Z',
  lastOpenedAt: '2026-11-19T10:00:00.000Z',
  completedAt: '2026-11-19T10:20:00.000Z',
};
const unfinishedLesson: Lesson = {
  ...finishedLesson,
  id: 'lesson-5',
  number: 5,
  completedAt: null,
};

describe('startLesson', () => {
  it('makes lesson 1 with the given words when there are no lessons', () => {
    expect(startLesson([], words, now, 6)).toEqual({
      id: 'lesson-1',
      number: 1,
      wordIds: ['word-a', 'word-b', 'word-c'],
      taskResults: {},
      xpEarned: 0,
      startedAt: '2026-11-20T10:00:00.000Z',
      lastOpenedAt: '2026-11-20T10:00:00.000Z',
      completedAt: null,
    });
  });

  it('numbers the lesson after the highest one, finished or not', () => {
    expect(startLesson([finishedLesson], words, now, 6).number).toBe(5);
    expect(
      startLesson([unfinishedLesson, finishedLesson], words, now, 6),
    ).toMatchObject({
      id: 'lesson-6',
      number: 6,
      wordIds: ['word-a', 'word-b', 'word-c'],
    });
  });

  it('takes the first words up to the limit, each of them once', () => {
    const wordsWithRepeat = [manyWords[0]!, ...manyWords];
    expect(startLesson([], wordsWithRepeat, now, 6).wordIds).toEqual([
      'word-0',
      'word-1',
      'word-2',
      'word-3',
      'word-4',
      'word-5',
    ]);
    expect(startLesson([], wordsWithRepeat, now, 4).wordIds).toEqual([
      'word-0',
      'word-1',
      'word-2',
      'word-3',
    ]);
  });

  it('opens the new lesson after every other one when the clock went back', () => {
    const openedLater = {
      ...unfinishedLesson,
      lastOpenedAt: '2026-11-25T10:00:00.000Z',
    };
    expect(startLesson([openedLater], words, now, 6)).toMatchObject({
      startedAt: '2026-11-20T10:00:00.000Z',
      lastOpenedAt: '2026-11-25T10:00:00.001Z',
    });
  });
});

describe('addWordsToLesson', () => {
  it('keeps the words of the lesson first and repeats none', () => {
    expect(
      addWordsToLesson({ ...unfinishedLesson, wordIds: ['word-b'] }, words, 6)
        .wordIds,
    ).toEqual(['word-b', 'word-a', 'word-c']);
  });

  it('only fills the room that is left', () => {
    const wordIds = ['1', '2', '3', '4', '5'];
    expect(
      addWordsToLesson({ ...unfinishedLesson, wordIds }, manyWords, 6).wordIds,
    ).toEqual([...wordIds, 'word-0']);
  });

  it('takes more words when the limit is higher', () => {
    expect(
      addWordsToLesson(
        { ...unfinishedLesson, wordIds: ['1', '2', '3', '4', '5', '6'] },
        manyWords,
        10,
      ).wordIds,
    ).toHaveLength(10);
  });
});
