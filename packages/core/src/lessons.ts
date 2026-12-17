import type { BossRound } from './boss';
import { isNewWord } from './create-records';
import type { Lesson } from './lesson';
import type { Word } from './word';

export function isUnfinished(lesson: Lesson): boolean {
  return lesson.completedAt === null;
}

function lastOpened(lesson: Lesson): string {
  return lesson.lastOpenedAt ?? lesson.startedAt ?? '';
}

export function unfinishedLessons(lessons: Lesson[]): Lesson[] {
  return lessons
    .filter(isUnfinished)
    .sort(
      (first, second) =>
        lastOpened(second).localeCompare(lastOpened(first)) ||
        second.number - first.number,
    );
}

export function currentLesson(lessons: Lesson[]): Lesson | undefined {
  return unfinishedLessons(lessons)[0];
}

export function nextOpenedAt(lessons: Lesson[], now: Date): string {
  const newest = lessons.reduce(
    (latest, lesson) => Math.max(latest, Date.parse(lastOpened(lesson)) || 0),
    now.getTime() - 1,
  );
  return new Date(newest + 1).toISOString();
}

export function finishedLessons(lessons: Lesson[]): Lesson[] {
  return lessons
    .filter((lesson) => !isUnfinished(lesson))
    .sort(
      (first, second) =>
        (second.completedAt ?? '').localeCompare(first.completedAt ?? '') ||
        second.number - first.number,
    );
}

export const lessonsPerBossRound = 5;

export function lessonsAwaitingBossRound(
  lessons: Lesson[],
  bossRounds: BossRound[],
): Lesson[] {
  const lessonIdsInPassedRounds = new Set(
    bossRounds
      .filter((round) => round.passed && !round.isRepeat)
      .flatMap((round) => round.lessonIds),
  );
  return finishedLessons(lessons)
    .filter((lesson) => !lessonIdsInPassedRounds.has(lesson.id))
    .reverse();
}

export function bossRoundBlocks(
  lessons: Lesson[],
  bossRounds: BossRound[],
): Lesson[][] {
  const awaiting = lessonsAwaitingBossRound(lessons, bossRounds);
  return Array.from(
    { length: Math.floor(awaiting.length / lessonsPerBossRound) },
    (_, index) =>
      awaiting.slice(
        index * lessonsPerBossRound,
        (index + 1) * lessonsPerBossRound,
      ),
  );
}

export function bossRoundProgress(
  lessons: Lesson[],
  bossRounds: BossRound[],
): {
  lessonsDone: number;
  lessonsTotal: number;
} {
  return {
    lessonsDone: Math.min(
      lessonsAwaitingBossRound(lessons, bossRounds).length,
      lessonsPerBossRound,
    ),
    lessonsTotal: lessonsPerBossRound,
  };
}

export function totalXp(
  lessons: Lesson[],
  bossRounds: BossRound[] = [],
): number {
  const lessonsXp = lessons
    .filter((lesson) => !isUnfinished(lesson))
    .reduce((total, lesson) => total + lesson.xpEarned, 0);
  return bossRounds.reduce((total, round) => total + round.xpEarned, lessonsXp);
}

export function wordIdsInUnfinishedLessons(lessons: Lesson[]): Set<string> {
  return new Set(
    lessons.filter(isUnfinished).flatMap((lesson) => lesson.wordIds),
  );
}

export function wordsForLesson(
  words: Word[],
  lessons: Lesson[],
  typedWordIds: string[],
): Word[] {
  const takenWordIds = wordIdsInUnfinishedLessons(lessons);
  return words.filter(
    (word) =>
      isNewWord(word) &&
      (typedWordIds.length === 0
        ? !takenWordIds.has(word.id)
        : typedWordIds.includes(word.id)),
  );
}
