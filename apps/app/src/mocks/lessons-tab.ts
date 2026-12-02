import type { Lesson } from '@daily-chunk/core';

import { bahnhof, demoWords, fahrkarte, gleis, verspaetet } from './words';

const result = (correct: number, total: number) => ({ correct, total });

export const lessonsTabNow = new Date('2026-12-02T10:00:00');

export const unfinishedDemoLesson = {
  id: 'lesson-1',
  number: 1,
  wordIds: demoWords.map((word) => word.id),
  taskResults: {
    flashcards: result(4, 4),
    crossword: result(4, 4),
    listen: result(3, 4),
  },
  xpEarned: 60,
  startedAt: '2026-12-01T18:00:00',
  lastOpenedAt: '2026-12-02T09:00:00',
  completedAt: null,
} satisfies Lesson;

export const emptyDemoLesson = {
  id: 'lesson-2',
  number: 2,
  wordIds: [gleis.id, bahnhof.id],
  taskResults: {},
  xpEarned: 0,
  startedAt: '2026-12-01T19:00:00',
  lastOpenedAt: '2026-12-01T19:00:00',
  completedAt: null,
} satisfies Lesson;

export const finishedDemoLesson = {
  id: 'lesson-3',
  number: 3,
  wordIds: [fahrkarte.id, verspaetet.id, gleis.id, bahnhof.id],
  taskResults: {
    flashcards: result(4, 4),
    crossword: result(4, 4),
    listen: result(4, 4),
    read: result(3, 4),
    answer: result(3, 4),
    'gap-fill': result(7, 8),
    translate: result(3, 4),
  },
  xpEarned: 240,
  startedAt: '2026-11-30T18:00:00',
  lastOpenedAt: '2026-12-01T08:00:00',
  completedAt: '2026-12-01T08:30:00',
} satisfies Lesson;

export const demoLessons: Lesson[] = [
  unfinishedDemoLesson,
  emptyDemoLesson,
  finishedDemoLesson,
];
