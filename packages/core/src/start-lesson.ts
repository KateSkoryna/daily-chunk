import type { Lesson } from './lesson';
import { nextOpenedAt } from './lessons';
import type { Word } from './word';

function nextLessonNumber(lessons: Lesson[]): number {
  return (
    lessons.reduce((highest, lesson) => Math.max(highest, lesson.number), 0) + 1
  );
}

export function startLesson(
  lessons: Lesson[],
  words: Word[],
  now: Date,
  maxWords: number,
): Lesson {
  const number = nextLessonNumber(lessons);
  const timestamp = now.toISOString();
  return {
    id: `lesson-${number}`,
    number,
    wordIds: [...new Set(words.map((word) => word.id))].slice(0, maxWords),
    taskResults: {},
    xpEarned: 0,
    startedAt: timestamp,
    lastOpenedAt: nextOpenedAt(lessons, now),
    completedAt: null,
  };
}

export function addWordsToLesson(
  lesson: Lesson,
  words: Word[],
  maxWords: number,
): Lesson {
  const wordIds = new Set([...lesson.wordIds, ...words.map((word) => word.id)]);
  return { ...lesson, wordIds: [...wordIds].slice(0, maxWords) };
}
