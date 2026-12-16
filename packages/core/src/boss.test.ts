import { getTargetLanguagePack } from '@daily-chunk/languages';
import { describe, expect, it } from 'vitest';

import type { BossSentence } from './ai';
import {
  answerBossItem,
  bossHeartsLeft,
  bossResult,
  bossRoundWords,
  createBossRound,
  createBossSession,
  currentBossItem,
  isBossFinished,
  isBossRoundReady,
  type BossRound,
  type BossSession,
} from './boss';
import type { Lesson } from './lesson';
import type { Word } from './word';

const options = {
  nativeLanguage: 'en',
  pack: getTargetLanguagePack('de'),
  seed: 'boss',
} as const;

function lesson(number: number, wordIds: string[], isFinished = true): Lesson {
  return {
    id: `lesson-${number}`,
    number,
    wordIds,
    taskResults: {},
    xpEarned: 100,
    startedAt: '2026-11-01T10:00:00.000Z',
    lastOpenedAt: null,
    completedAt: isFinished
      ? `2026-11-${String(10 + number).padStart(2, '0')}T10:00:00.000Z`
      : null,
  };
}

function word(id: string, lemma: string, translation: string): Word {
  return {
    id,
    targetLanguage: 'de',
    lemma,
    partOfSpeech: 'noun',
    gender: 'masc',
    sentence: '',
    sentenceTranslations: {},
    translations: { en: translation, ru: translation },
    reviewStage: 1,
    nextReviewAt: null,
    learnedAt: null,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
  };
}

const lessonWords = [
  word('w1', 'Bahnhof', 'station'),
  word('w2', 'Apfel', 'apple'),
  word('w3', 'Käse', 'cheese'),
  word('w4', 'Süßigkeit', 'sweet'),
];

const sentences: BossSentence[] = [
  {
    wordId: 'w1',
    prompt: 'I wait at the station.',
    answer: 'Ich warte am Bahnhof.',
    trap: 'im',
  },
];

function session(words: Word[] = lessonWords): BossSession {
  return createBossSession(words, sentences, options);
}

function answerCorrectly(from: BossSession): BossSession {
  const item = currentBossItem(from);
  if (!item) return from;
  return answerBossItem(from, item.answer);
}

function answerWrongly(from: BossSession): BossSession {
  return answerBossItem(from, 'nonsense');
}

describe('isBossRoundReady', () => {
  const lessons = (count: number) =>
    Array.from({ length: count }, (_, index) => lesson(index + 1, []));
  const passedRound: BossRound = {
    id: 'boss-1',
    lessonIds: [],
    passed: true,
    xpEarned: 0,
    finishedAt: '2026-11-30T10:00:00.000Z',
  };

  it('is ready at exactly 5 finished lessons, not at 4', () => {
    expect(isBossRoundReady(lessons(4), [])).toBe(false);
    expect(isBossRoundReady(lessons(5), [])).toBe(true);
  });

  it('does not count a lesson that is still open', () => {
    expect(isBossRoundReady([...lessons(4), lesson(5, [], false)], [])).toBe(
      false,
    );
  });

  it('counts again from 0 after a passed round', () => {
    expect(isBossRoundReady(lessons(5), [passedRound])).toBe(false);
    expect(
      isBossRoundReady(
        [
          ...lessons(5),
          ...[6, 7, 8, 9, 10].map((number) => ({
            ...lesson(number, []),
            completedAt: `2026-12-0${number - 5}T10:00:00.000Z`,
          })),
        ],
        [passedRound],
      ),
    ).toBe(true);
  });
});

describe('bossRoundWords', () => {
  const words = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) =>
    word(id, id, id),
  );
  const lessons = [
    lesson(1, ['a']),
    lesson(2, ['b']),
    lesson(3, ['c']),
    lesson(4, ['d']),
    lesson(5, ['e']),
    lesson(6, ['f']),
    lesson(7, ['g'], false),
  ];

  it('takes words only from the last 5 finished lessons', () => {
    expect(bossRoundWords(lessons, [], words).map((found) => found.id)).toEqual(
      ['b', 'c', 'd', 'e', 'f'],
    );
  });

  it('leaves out lessons finished before the last passed round', () => {
    const passed: BossRound = {
      id: 'boss-1',
      lessonIds: [],
      passed: true,
      xpEarned: 0,
      finishedAt: '2026-11-13T12:00:00.000Z',
    };

    expect(
      bossRoundWords(lessons, [passed], words).map((found) => found.id),
    ).toEqual(['d', 'e', 'f']);
  });
});

describe('createBossSession', () => {
  it('runs Type it, Pick 1 of 3 and Build in that order', () => {
    const { items } = session();

    expect(items.map((item) => item.part)).toEqual([
      'type',
      'type',
      'type',
      'type',
      'pick',
      'pick',
      'pick',
      'pick',
      'build',
    ]);
  });

  it('asks for the article with a noun and shows the translation', () => {
    const [first] = session().items;

    expect(first).toMatchObject({ part: 'type' });
    expect(first?.answer).toMatch(/^der (Bahnhof|Apfel|Käse|Süßigkeit)$/);
    expect(first?.prompt).toMatch(/station|apple|cheese|sweet/);
  });

  it('offers the right translation and two others, no repeats', () => {
    const pickItems = session().items.flatMap((item) =>
      item.part === 'pick' ? [item] : [],
    );

    expect(pickItems).toHaveLength(4);
    for (const item of pickItems) {
      expect(item.options).toHaveLength(3);
      expect(item.options).toContain(item.answer);
      expect(new Set(item.options).size).toBe(3);
    }
  });

  it('offers fewer options when there are fewer words or equal translations', () => {
    const twins = [word('t1', 'Auto', 'car'), word('t2', 'Wagen', 'car')];
    const optionCounts = (words: Word[]) =>
      session(words).items.flatMap((item) =>
        item.part === 'pick' ? [item.options.length] : [],
      );

    expect(optionCounts([lessonWords[0] as Word])).toEqual([1]);
    expect(optionCounts(lessonWords.slice(0, 2))).toEqual([2, 2]);
    expect(optionCounts(twins)).toEqual([1, 1]);
  });

  it('gives fewer items when there are fewer words', () => {
    const items = session(lessonWords.slice(0, 2)).items;

    expect(items.filter((item) => item.part === 'type')).toHaveLength(2);
    expect(items.filter((item) => item.part === 'pick')).toHaveLength(2);
  });

  it('caps the parts at 10, 10 and 5 items', () => {
    const manyWords = Array.from({ length: 14 }, (_, index) =>
      word(`m${index}`, `Wort${index}`, `word ${index}`),
    );
    const manySentences = manyWords.map((manyWord) => ({
      ...sentences[0]!,
      wordId: manyWord.id,
    }));
    const { items } = createBossSession(manyWords, manySentences, options);

    expect(items.filter((item) => item.part === 'type')).toHaveLength(10);
    expect(items.filter((item) => item.part === 'pick')).toHaveLength(10);
    expect(items.filter((item) => item.part === 'build')).toHaveLength(5);
  });

  it('puts one trap tile among the tiles of a sentence', () => {
    const build = session().items.find((item) => item.part === 'build');

    expect(
      build?.part === 'build' && build.tiles.map((tile) => tile.text).sort(),
    ).toEqual(['Bahnhof.', 'Ich', 'am', 'im', 'warte'].sort());
  });

  it('is the same for the same seed', () => {
    expect(session()).toEqual(session());
  });
});

describe('answerBossItem', () => {
  it('accepts a typed noun with its article in any case', () => {
    const first = session();
    const item = currentBossItem(first);
    const answered = answerBossItem(first, ` ${item?.answer.toLowerCase()} `);

    expect(answered.answers).toEqual([
      { given: ` ${item?.answer.toLowerCase()} `, wasCorrect: true },
    ]);
  });

  it('accepts umlaut alternatives (ae, oe, ue, ss)', () => {
    const umlauts = createBossSession(
      [word('w3', 'Käse', 'cheese')],
      [],
      options,
    );

    expect(answerBossItem(umlauts, 'der Kaese').answers[0]?.wasCorrect).toBe(
      true,
    );
    expect(
      answerBossItem(
        createBossSession([word('w4', 'Süßigkeit', 'sweet')], [], options),
        'der Suessigkeit',
      ).answers[0]?.wasCorrect,
    ).toBe(true);
  });

  it('checks the picked translation and the built sentence', () => {
    let current = session([lessonWords[0] as Word]);
    current = answerCorrectly(current);
    current = answerBossItem(current, 'station');
    current = answerBossItem(current, 'Ich warte am Bahnhof.');

    expect(current.answers.map((answer) => answer.wasCorrect)).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('rejects the trap tile in a built sentence', () => {
    let current = session([lessonWords[0] as Word]);
    current = answerCorrectly(answerCorrectly(current));
    current = answerBossItem(current, 'Ich warte im Bahnhof.');

    expect(current.answers[2]?.wasCorrect).toBe(false);
  });

  it('does nothing after the round has finished', () => {
    let current = session([lessonWords[0] as Word]);
    current = answerCorrectly(answerCorrectly(answerCorrectly(current)));

    expect(isBossFinished(current)).toBe(true);
    expect(answerBossItem(current, 'x')).toBe(current);
  });
});

describe('hearts', () => {
  it('costs one heart for a wrong answer', () => {
    expect(bossHeartsLeft(session())).toBe(3);
    expect(bossHeartsLeft(answerWrongly(session()))).toBe(2);
    expect(bossHeartsLeft(answerCorrectly(session()))).toBe(3);
  });

  it('ends the round as failed at 0 hearts', () => {
    const failed = answerWrongly(answerWrongly(answerWrongly(session())));
    const result = bossResult(failed);

    expect(isBossFinished(failed)).toBe(true);
    expect(currentBossItem(failed)).toBeUndefined();
    expect(result).toMatchObject({ passed: false, heartsLeft: 0 });
  });
});

describe('bossResult', () => {
  it('passes with every part done and at least 1 heart, 10 XP per correct item', () => {
    let current = session();
    current = answerWrongly(answerWrongly(current));
    while (!isBossFinished(current)) current = answerCorrectly(current);
    const result = bossResult(current);

    expect(result.passed).toBe(true);
    expect(result.heartsLeft).toBe(1);
    expect(result.correctCount).toBe(current.items.length - 2);
    expect(result.xpEarned).toBe((current.items.length - 2) * 10);
  });

  it('is not passed before every item is answered', () => {
    expect(bossResult(answerCorrectly(session())).passed).toBe(false);
  });

  it('marks a word right only when all its items were right', () => {
    let current = session([lessonWords[0] as Word]);
    current = answerWrongly(current);
    current = answerCorrectly(answerCorrectly(current));

    expect(bossResult(current).words).toEqual([
      { wordId: 'w1', wasCorrect: false },
    ]);
    expect(
      bossResult(answerCorrectly(session([lessonWords[0] as Word]))).words,
    ).toEqual([{ wordId: 'w1', wasCorrect: true }]);
  });

  it('builds the stored round from the result', () => {
    const current = answerCorrectly(session());
    const round = createBossRound(
      bossResult(current),
      ['lesson-1'],
      new Date('2026-12-01T10:00:00.000Z'),
    );

    expect(round).toEqual({
      id: 'boss-2026-12-01T10:00:00.000Z',
      lessonIds: ['lesson-1'],
      passed: false,
      xpEarned: 10,
      finishedAt: '2026-12-01T10:00:00.000Z',
    });
  });
});
