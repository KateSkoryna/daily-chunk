import { describe, expect, it } from 'vitest';

import { lessonTaskTypes } from './lesson';
import {
  areAllSectionsFinished,
  finishedSections,
  lessonAccuracy,
  lessonProgress,
  nextOpenSection,
} from './sections';

const result = { correct: 1, total: 1 };
const all = Object.fromEntries(lessonTaskTypes.map((task) => [task, result]));

describe('sections', () => {
  it('lists the finished sections in lesson order', () => {
    expect(
      finishedSections({ taskResults: { read: result, flashcards: result } }),
    ).toEqual(['flashcards', 'read']);
  });

  it('is finished only when every section is', () => {
    expect(areAllSectionsFinished({ taskResults: all })).toBe(true);
    expect(
      areAllSectionsFinished({ taskResults: { ...all, listen: undefined } }),
    ).toBe(false);
  });

  it('goes on to the next open section, then back to a skipped one', () => {
    expect(
      nextOpenSection({ taskResults: { flashcards: result } }, 'flashcards'),
    ).toBe('crossword');
    expect(
      nextOpenSection(
        { taskResults: { ...all, listen: undefined } },
        'translate',
      ),
    ).toBe('listen');
    expect(nextOpenSection({ taskResults: all }, 'translate')).toBeUndefined();
  });
});

describe('lesson progress', () => {
  it('counts the finished sections and rounds the percent', () => {
    expect(
      lessonProgress({
        taskResults: { flashcards: result, crossword: result, listen: result },
      }),
    ).toEqual({ done: 3, total: 7, percent: 43 });
    expect(lessonProgress({ taskResults: {} }).percent).toBe(0);
    expect(lessonProgress({ taskResults: all }).percent).toBe(100);
  });

  it('gives the accuracy over every answer, none without answers', () => {
    expect(
      lessonAccuracy({
        taskResults: {
          flashcards: { correct: 3, total: 3 },
          answer: { correct: 1, total: 4 },
        },
      }),
    ).toBe(57);
    expect(lessonAccuracy({ taskResults: {} })).toBeUndefined();
  });
});
