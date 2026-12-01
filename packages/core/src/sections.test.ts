import { describe, expect, it } from 'vitest';

import { lessonTaskTypes } from './lesson';
import {
  areAllSectionsFinished,
  finishedSections,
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
