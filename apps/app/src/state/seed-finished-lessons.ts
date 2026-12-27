import {
  lessonTaskTypes,
  lessonXp,
  startLesson,
  type Lesson,
  type TaskResult,
  type Word,
} from '@daily-chunk/core';

const wordsPerSeededLesson = 3;
const allRight: TaskResult = { correct: 1, total: 1 };

export function seedFinishedLessons(
  lessons: Lesson[],
  words: Word[],
  count: number,
  now: Date,
): Lesson[] {
  const seeded: Lesson[] = [];
  for (let index = 0; index < count; index += 1) {
    const firstWordIndex = (index * wordsPerSeededLesson) % (words.length || 1);
    const lessonWords = Array.from(
      { length: Math.min(wordsPerSeededLesson, words.length) },
      (_, offset) => words[(firstWordIndex + offset) % words.length] as Word,
    );
    const startedAt = new Date(now.getTime() + index);
    seeded.push({
      ...startLesson(
        [...lessons, ...seeded],
        lessonWords,
        startedAt,
        wordsPerSeededLesson,
      ),
      taskResults: Object.fromEntries(
        lessonTaskTypes.map((task) => [task, allRight]),
      ),
      xpEarned: lessonXp,
      completedAt: startedAt.toISOString(),
    });
  }
  return seeded;
}
