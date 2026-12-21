import type { GenderRole } from '@daily-chunk/languages';

import { lessonTaskTypes, type Lesson, type LessonTaskType } from './lesson';
import type { ReviewLog } from './review-log';
import { partsOfSpeech, type PartOfSpeech, type Word } from './word';

export const articleGenders = [
  'masc',
  'fem',
  'neut',
  'plural',
] as const satisfies readonly GenderRole[];

export const daysPerWeek = 7;
export const monthsPerYear = 12;

export type LearnedBar = {
  count: number;
  isCurrent: boolean;
};

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function startOfDay(date: Date): Date {
  return addDays(date, 0);
}

function mondayOf(date: Date): Date {
  return addDays(date, -((date.getDay() + 6) % daysPerWeek));
}

function distinctWordsBetween(
  logs: ReviewLog[],
  from: Date,
  until: Date,
): number {
  const wordIds = new Set<string>();
  for (const log of logs) {
    const reviewedAt = new Date(log.reviewedAt).getTime();
    if (reviewedAt >= from.getTime() && reviewedAt < until.getTime()) {
      wordIds.add(log.wordId);
    }
  }
  return wordIds.size;
}

export function learnedPerDay(logs: ReviewLog[], now: Date): LearnedBar[] {
  const monday = mondayOf(now);
  const today = startOfDay(now).getTime();
  return Array.from({ length: daysPerWeek }, (_, index) => {
    const day = addDays(monday, index);
    return {
      count: distinctWordsBetween(logs, day, addDays(day, 1)),
      isCurrent: day.getTime() === today,
    };
  });
}

export function weekStart(now: Date): Date {
  return mondayOf(now);
}

export function learnedPerWeek(logs: ReviewLog[], now: Date): LearnedBar[] {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const today = startOfDay(now).getTime();
  const bars: LearnedBar[] = [];
  let from = monthStart;
  while (from.getTime() < nextMonthStart.getTime()) {
    const nextMonday = addDays(mondayOf(from), 7);
    const until =
      nextMonday.getTime() < nextMonthStart.getTime()
        ? nextMonday
        : nextMonthStart;
    bars.push({
      count: distinctWordsBetween(logs, from, until),
      isCurrent: today >= from.getTime() && today < until.getTime(),
    });
    from = until;
  }
  return bars;
}

export function learnedPerMonth(logs: ReviewLog[], now: Date): LearnedBar[] {
  return Array.from({ length: monthsPerYear }, (_, month) => ({
    count: distinctWordsBetween(
      logs,
      new Date(now.getFullYear(), month, 1),
      new Date(now.getFullYear(), month + 1, 1),
    ),
    isCurrent: month === now.getMonth(),
  }));
}

export type Accuracy<Key> = {
  key: Key;
  correct: number;
  total: number;
  percent: number | undefined;
};

function toAccuracy<Key>(key: Key, correct: number, total: number) {
  return {
    key,
    correct,
    total,
    percent: total === 0 ? undefined : Math.round((correct / total) * 100),
  } satisfies Accuracy<Key>;
}

export function weakest<Key>(entries: Accuracy<Key>[]): Key | undefined {
  let lowest: Accuracy<Key> | undefined;
  for (const entry of entries) {
    if (entry.percent === undefined) continue;
    if (lowest === undefined || entry.percent < lowest.percent!) {
      lowest = entry;
    }
  }
  return lowest?.key;
}

export function strongest<Key>(entries: Accuracy<Key>[]): Key | undefined {
  let highest: Accuracy<Key> | undefined;
  for (const entry of entries) {
    if (entry.percent === undefined) continue;
    if (highest === undefined || entry.percent > highest.percent!) {
      highest = entry;
    }
  }
  return highest?.key;
}

export function wordsByPartOfSpeech(
  words: Word[],
): { key: PartOfSpeech; count: number }[] {
  return partsOfSpeech.map((partOfSpeech) => ({
    key: partOfSpeech,
    count: words.filter((word) => word.partOfSpeech === partOfSpeech).length,
  }));
}

export function accuracyByPartOfSpeech(
  logs: ReviewLog[],
  words: Word[],
): Accuracy<PartOfSpeech>[] {
  const partOfSpeechOfWord = new Map(
    words.map((word) => [word.id, word.partOfSpeech]),
  );
  return partsOfSpeech.map((partOfSpeech) => {
    const wordLogs = withoutLessonLogs(logs).filter(
      (log) => partOfSpeechOfWord.get(log.wordId) === partOfSpeech,
    );
    return toAccuracy(
      partOfSpeech,
      wordLogs.filter((log) => log.wasCorrect).length,
      wordLogs.length,
    );
  });
}

export function accuracyBySection(
  lessons: Lesson[],
): Accuracy<LessonTaskType>[] {
  const sections = new Map<
    LessonTaskType,
    { correct: number; total: number }
  >();
  for (const lesson of lessons) {
    for (const [section, result] of Object.entries(lesson.taskResults)) {
      const sum = sections.get(section as LessonTaskType) ?? {
        correct: 0,
        total: 0,
      };
      sum.correct += result.correct;
      sum.total += result.total;
      sections.set(section as LessonTaskType, sum);
    }
  }
  return lessonTaskTypes.map((section) => {
    const sum = sections.get(section);
    return toAccuracy(section, sum?.correct ?? 0, sum?.total ?? 0);
  });
}

export type StatsPeriod = 'week' | 'month' | 'year';

export function wordsAnsweredIn(
  logs: ReviewLog[],
  period: StatsPeriod,
  now: Date,
): number {
  const year = now.getFullYear();
  const month = now.getMonth();
  if (period === 'week') {
    const monday = mondayOf(now);
    return distinctWordsBetween(logs, monday, addDays(monday, daysPerWeek));
  }
  return period === 'month'
    ? distinctWordsBetween(
        logs,
        new Date(year, month, 1),
        new Date(year, month + 1, 1),
      )
    : distinctWordsBetween(
        logs,
        new Date(year, 0, 1),
        new Date(year + 1, 0, 1),
      );
}

function withoutLessonLogs(logs: ReviewLog[]): ReviewLog[] {
  // lesson logs are all saved as correct, so they say nothing about accuracy
  return logs.filter((log) => log.source !== 'lesson');
}

export function articleAccuracy(
  logs: ReviewLog[],
  words: Word[],
): Accuracy<GenderRole>[] {
  const genderOfWord = new Map(words.map((word) => [word.id, word.gender]));
  return articleGenders.map((gender) => {
    const genderLogs = withoutLessonLogs(logs).filter(
      (log) => genderOfWord.get(log.wordId) === gender,
    );
    return toAccuracy(
      gender,
      genderLogs.filter((log) => log.wasCorrect).length,
      genderLogs.length,
    );
  });
}
