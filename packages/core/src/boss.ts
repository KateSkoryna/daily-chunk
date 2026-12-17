import type {
  NativeLanguage,
  TargetLanguagePack,
} from '@daily-chunk/languages';

import type { BossSentence } from './ai';
import { answerTiles, answerWords, type AnswerTile } from './answer-task';
import type { Lesson } from './lesson';
import {
  bossRoundProgress,
  bossRoundBlocks,
  lessonsPerBossRound,
} from './lessons';
import { shuffleOptions } from './quiz';
import { matchesTypedAnswer } from './review';
import type { Word } from './word';

export const bossParts = ['type', 'pick', 'build'] as const;

export type BossPart = (typeof bossParts)[number];

export const bossHearts = 3;
export const bossXpPerItem = 10;
export const bossItemCounts: Readonly<Record<BossPart, number>> = {
  type: 10,
  pick: 10,
  build: 5,
};
const optionsPerPick = 3;

export type BossRound = {
  id: string;
  lessonIds: string[];
  passed: boolean;
  xpEarned: number;
  finishedAt: string;
  correctCount?: number;
  mistakes?: number;
  total?: number;
  isRepeat?: boolean;
};

type BossItemBase = { wordId: string; prompt: string; answer: string };

export type BossItem =
  | (BossItemBase & { part: 'type' })
  | (BossItemBase & { part: 'pick'; options: string[] })
  | (BossItemBase & { part: 'build'; tiles: AnswerTile[] });

export type BossAnswer = { given: string; wasCorrect: boolean };

export type BossSession = {
  items: BossItem[];
  answers: BossAnswer[];
  typingAlternatives: Readonly<Record<string, string>>;
};

export type BossSessionOptions = {
  nativeLanguage: NativeLanguage;
  pack: Pick<TargetLanguagePack, 'articles' | 'typingAlternatives'>;
  seed: string;
};

export type BossWordResult = { wordId: string; wasCorrect: boolean };

export type BossResult = {
  passed: boolean;
  heartsLeft: number;
  correctCount: number;
  xpEarned: number;
  words: BossWordResult[];
};

export function isBossRoundReady(
  lessons: Lesson[],
  bossRounds: BossRound[],
): boolean {
  return (
    bossRoundProgress(lessons, bossRounds).lessonsDone >= lessonsPerBossRound
  );
}

export function bossRoundLessons(
  lessons: Lesson[],
  bossRounds: BossRound[],
  blockLessonId?: string,
): Lesson[] {
  const blocks = bossRoundBlocks(lessons, bossRounds);
  const chosen = blockLessonId
    ? blocks.find((block) =>
        block.some((lesson) => lesson.id === blockLessonId),
      )
    : undefined;
  return chosen ?? blocks[0] ?? [];
}

export function lessonNumbers(lessons: Lesson[]): number[] {
  return lessons.map((lesson) => lesson.number).sort((a, b) => a - b);
}

export function roundLessonNumbers(
  lessons: Lesson[],
  round: BossRound,
): number[] {
  return lessonNumbers(repeatedRoundLessons(lessons, round));
}

export function formatNumberRuns(numbers: number[]): string {
  const runs: string[] = [];
  let index = 0;
  while (index < numbers.length) {
    let end = index;
    while (numbers[end + 1] === numbers[end]! + 1) end += 1;
    runs.push(
      end === index ? `${numbers[index]}` : `${numbers[index]}–${numbers[end]}`,
    );
    index = end + 1;
  }
  return runs.join(', ');
}

export function bossRoundNumbers(rounds: BossRound[]): Map<string, number> {
  const numberBySet = new Map<string, number>();
  const numbers = new Map<string, number>();
  const oldestFirst = [...rounds].sort((first, second) =>
    first.finishedAt.localeCompare(second.finishedAt),
  );
  for (const round of oldestFirst) {
    const setKey = [...round.lessonIds].sort().join(',');
    if (!numberBySet.has(setKey)) numberBySet.set(setKey, numberBySet.size + 1);
    numbers.set(round.id, numberBySet.get(setKey) ?? 0);
  }
  return numbers;
}

export function repeatedRoundLessons(
  lessons: Lesson[],
  round: BossRound,
): Lesson[] {
  const lessonIds = new Set(round.lessonIds);
  return lessons.filter((lesson) => lessonIds.has(lesson.id));
}

export function bossRoundWords(
  lessons: Lesson[],
  bossRounds: BossRound[],
  words: Word[],
): Word[] {
  const wordIds = new Set(
    bossRoundLessons(lessons, bossRounds).flatMap((lesson) => lesson.wordIds),
  );
  return words.filter((word) => wordIds.has(word.id));
}

function displayedLemma(
  word: Word,
  articles: BossSessionOptions['pack']['articles'],
): string {
  return word.partOfSpeech === 'noun' && word.gender
    ? `${articles[word.gender]} ${word.lemma}`
    : word.lemma;
}

function shuffledWords(words: Word[], seed: string): Word[] {
  const order = shuffleOptions(
    words.map((word) => word.id),
    seed,
  );
  return order.flatMap((wordId) => words.filter((word) => word.id === wordId));
}

function typeItems(words: Word[], options: BossSessionOptions): BossItem[] {
  return shuffledWords(words, `${options.seed}-type`)
    .slice(0, bossItemCounts.type)
    .map((word) => ({
      part: 'type',
      wordId: word.id,
      prompt: word.translations[options.nativeLanguage] ?? word.lemma,
      answer: displayedLemma(word, options.pack.articles),
    }));
}

function pickItems(words: Word[], options: BossSessionOptions): BossItem[] {
  const translationOf = (word: Word) =>
    word.translations[options.nativeLanguage] ?? word.lemma;
  return shuffledWords(words, `${options.seed}-pick`)
    .slice(0, bossItemCounts.pick)
    .map((word) => {
      const answer = translationOf(word);
      const wrongOptions = shuffledWords(
        words.filter((other) => translationOf(other) !== answer),
        `${options.seed}-pick-${word.id}`,
      )
        .map(translationOf)
        .filter((option, index, all) => all.indexOf(option) === index)
        .slice(0, optionsPerPick - 1);
      return {
        part: 'pick',
        wordId: word.id,
        prompt: displayedLemma(word, options.pack.articles),
        answer,
        options: shuffleOptions(
          [answer, ...wrongOptions],
          `${options.seed}-options-${word.id}`,
        ),
      };
    });
}

function buildItems(
  words: Word[],
  sentences: BossSentence[],
  options: BossSessionOptions,
): BossItem[] {
  const wordIds = new Set(words.map((word) => word.id));
  return sentences
    .filter((sentence) => wordIds.has(sentence.wordId))
    .slice(0, bossItemCounts.build)
    .map((sentence, index) => ({
      part: 'build',
      wordId: sentence.wordId,
      prompt: sentence.prompt,
      answer: sentence.answer,
      tiles: answerTiles(
        `${sentence.answer} ${sentence.trap}`,
        `${options.seed}-build-${index}`,
      ),
    }));
}

export function createBossSession(
  words: Word[],
  sentences: BossSentence[],
  options: BossSessionOptions,
): BossSession {
  return {
    items: [
      ...typeItems(words, options),
      ...pickItems(words, options),
      ...buildItems(words, sentences, options),
    ],
    answers: [],
    typingAlternatives: options.pack.typingAlternatives,
  };
}

export function bossHeartsLeft(session: BossSession): number {
  const wrongCount = session.answers.filter(
    (answer) => !answer.wasCorrect,
  ).length;
  return Math.max(0, bossHearts - wrongCount);
}

export function isBossFinished(session: BossSession): boolean {
  return (
    bossHeartsLeft(session) === 0 ||
    session.answers.length >= session.items.length
  );
}

export function currentBossItem(session: BossSession): BossItem | undefined {
  return isBossFinished(session)
    ? undefined
    : session.items[session.answers.length];
}

export function answerBossItem(
  session: BossSession,
  given: string,
): BossSession {
  const item = currentBossItem(session);
  if (!item) return session;
  const wasCorrect =
    item.part === 'pick'
      ? given === item.answer
      : matchesTypedAnswer(
          answerWords(given).join(' '),
          item.answer,
          session.typingAlternatives,
        );
  return { ...session, answers: [...session.answers, { given, wasCorrect }] };
}

function bossWordResults(session: BossSession): BossWordResult[] {
  const results = new Map<string, boolean>();
  session.answers.forEach((answer, index) => {
    const { wordId } = session.items[index] as BossItem;
    results.set(wordId, (results.get(wordId) ?? true) && answer.wasCorrect);
  });
  return [...results].map(([wordId, wasCorrect]) => ({ wordId, wasCorrect }));
}

export function bossResult(session: BossSession): BossResult {
  const correctCount = session.answers.filter(
    (answer) => answer.wasCorrect,
  ).length;
  const heartsLeft = bossHeartsLeft(session);
  return {
    passed:
      session.items.length > 0 &&
      session.answers.length === session.items.length &&
      heartsLeft > 0,
    heartsLeft,
    correctCount,
    xpEarned: correctCount * bossXpPerItem,
    words: bossWordResults(session),
  };
}

export const bossIdPrefix = 'boss-';
export const bossRepeatIdPrefix = 'boss-repeat-';

export function createBossRound(
  result: BossResult,
  lessonIds: string[],
  finishedAt: Date,
  total: number,
  isRepeat = false,
): BossRound {
  const finishedAtText = finishedAt.toISOString();
  return {
    id: `${isRepeat ? bossRepeatIdPrefix : bossIdPrefix}${finishedAtText}`,
    lessonIds,
    passed: result.passed,
    xpEarned: result.xpEarned,
    finishedAt: finishedAtText,
    correctCount: result.correctCount,
    mistakes: bossHearts - result.heartsLeft,
    total,
    ...(isRepeat ? { isRepeat } : {}),
  };
}
