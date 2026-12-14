import {
  daysUntilReviewByStage,
  isDueForReview,
  scheduleAfterAnswer,
} from './srs';
import type { ReviewLog } from './review-log';
import type { Word } from './word';

export type ReviewSession = {
  words: Word[];
  answers: boolean[];
};

export function dueWords(words: Word[], now: Date): Word[] {
  return words
    .filter((word) => isDueForReview(word, now))
    .sort(
      (first, second) =>
        new Date(first.nextReviewAt ?? 0).getTime() -
        new Date(second.nextReviewAt ?? 0).getTime(),
    );
}

export function createReviewSession(words: Word[]): ReviewSession {
  return { words, answers: [] };
}

export function answerReview(
  session: ReviewSession,
  wasCorrect: boolean,
): ReviewSession {
  if (isReviewFinished(session)) return session;
  return { ...session, answers: [...session.answers, wasCorrect] };
}

export function isReviewFinished(session: ReviewSession): boolean {
  return session.answers.length >= session.words.length;
}

export function currentReviewWord(session: ReviewSession): Word | undefined {
  return session.words[session.answers.length];
}

export function reviewIntervalDays(word: Word): number | undefined {
  return word.reviewStage === 0
    ? undefined
    : daysUntilReviewByStage[word.reviewStage];
}

export function daysUntilNextReview(
  word: Word,
  wasCorrect: boolean,
  now: Date,
): number | undefined {
  const { nextReviewAt } = scheduleAfterAnswer(
    word.reviewStage,
    wasCorrect,
    now,
  );
  return nextReviewAt === null
    ? undefined
    : Math.round(
        (new Date(nextReviewAt).getTime() - now.getTime()) / millisecondsPerDay,
      );
}

export type ReviewTask =
  | { kind: 'word-order'; sentence: string }
  | {
      kind: 'gap-fill';
      before: string;
      after: string;
      answer: string;
    };

const millisecondsPerDay = 24 * 60 * 60 * 1000;

function characterSum(text: string): number {
  return [...text].reduce((sum, character) => sum + character.charCodeAt(0), 0);
}

function gapFillTask(word: Word): ReviewTask | undefined {
  const escaped = word.lemma.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?<!\\p{L})${escaped}(?!\\p{L})`, 'u').exec(
    word.sentence,
  );
  if (!match) return undefined;

  return {
    kind: 'gap-fill',
    before: word.sentence.slice(0, match.index),
    after: word.sentence.slice(match.index + word.lemma.length),
    answer: word.lemma,
  };
}

export function matchesTypedAnswer(
  typed: string,
  answer: string,
  alternatives: Readonly<Record<string, string>>,
): boolean {
  const normalise = (text: string) => text.trim().toLowerCase();
  const spelledOut = [...answer]
    .map((character) => alternatives[character.toLowerCase()] ?? character)
    .join('');
  return [answer, spelledOut].some(
    (accepted) => normalise(accepted) === normalise(typed),
  );
}

export function reviewTaskFor(word: Word): ReviewTask {
  const prefersGapFill = (word.reviewStage + characterSum(word.id)) % 2 === 0;
  return (
    (prefersGapFill ? gapFillTask(word) : undefined) ?? {
      kind: 'word-order',
      sentence: word.sentence,
    }
  );
}

const reviewSecondsPerWord = 20;

export function reviewMinutes(wordCount: number): number {
  return Math.max(1, Math.ceil((wordCount * reviewSecondsPerWord) / 60));
}

export type ReviewDay = {
  day: string;
  total: number;
  correct: number;
};

export function reviewDays(
  logs: ReviewLog[],
  dayOf: (timestamp: string) => string,
): ReviewDay[] {
  const days = new Map<string, ReviewDay>();
  for (const log of logs) {
    if (log.source !== 'review') continue;
    const day = dayOf(log.reviewedAt);
    const summary = days.get(day) ?? { day, total: 0, correct: 0 };
    summary.total += 1;
    if (log.wasCorrect) summary.correct += 1;
    days.set(day, summary);
  }
  return [...days.values()].sort((first, second) =>
    second.day.localeCompare(first.day),
  );
}
