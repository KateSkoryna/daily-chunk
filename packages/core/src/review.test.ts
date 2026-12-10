import { describe, expect, it } from 'vitest';

import {
  answerReview,
  createReviewSession,
  currentReviewWord,
  daysUntilNextReview,
  dueWords,
  isReviewFinished,
  reviewIntervalDays,
  matchesTypedAnswer,
  reviewTaskFor,
} from './review';
import { scheduleAfterAnswer } from './srs';
import type { ReviewStage, Word } from './word';

const now = new Date('2026-12-10T10:00:00.000Z');

function wordDueAt(
  id: string,
  nextReviewAt: string | null,
  reviewStage: ReviewStage = 2,
): Word {
  return {
    id,
    targetLanguage: 'de',
    lemma: id,
    partOfSpeech: 'noun',
    gender: 'masc',
    sentence: '',
    sentenceTranslations: { ru: '', en: '' },
    translations: { ru: '', en: '' },
    reviewStage,
    nextReviewAt,
    learnedAt: null,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  };
}

describe('dueWords', () => {
  it('keeps due words only, the oldest due date first', () => {
    const words = [
      wordDueAt('later', '2026-12-09T10:00:00.000Z'),
      wordDueAt('tomorrow', '2026-12-11T10:00:00.000Z'),
      wordDueAt('oldest', '2026-12-05T10:00:00.000Z'),
      wordDueAt('new', null, 0),
    ];

    expect(dueWords(words, now).map((word) => word.id)).toEqual([
      'oldest',
      'later',
    ]);
  });
});

describe('review session', () => {
  const first = wordDueAt('first', '2026-12-05T10:00:00.000Z', 3);
  const second = wordDueAt('second', '2026-12-06T10:00:00.000Z', 1);
  const words = [first, second];

  it('a correct answer moves the stage up and a wrong one keeps the stage and asks again tomorrow', () => {
    expect(scheduleAfterAnswer(first.reviewStage, true, now).reviewStage).toBe(
      4,
    );
    expect(scheduleAfterAnswer(first.reviewStage, false, now)).toMatchObject({
      reviewStage: 3,
      nextReviewAt: '2026-12-11T10:00:00.000Z',
    });
  });

  it('moves to the next card after each answer and is finished after the last', () => {
    let session = createReviewSession(words);
    expect(currentReviewWord(session)?.id).toBe('first');
    expect(isReviewFinished(session)).toBe(false);

    session = answerReview(session, true);
    expect(currentReviewWord(session)?.id).toBe('second');
    expect(isReviewFinished(session)).toBe(false);

    session = answerReview(session, false);
    expect(currentReviewWord(session)).toBeUndefined();
    expect(session.answers).toEqual([true, false]);
    expect(isReviewFinished(session)).toBe(true);
  });

  it('ignores answers after the last card', () => {
    const finished = answerReview(createReviewSession([first]), true);
    expect(answerReview(finished, false)).toBe(finished);
  });

  it('an empty session is finished at once', () => {
    expect(isReviewFinished(createReviewSession([]))).toBe(true);
  });
});

describe('reviewIntervalDays', () => {
  it('reads the interval of the current stage', () => {
    expect(reviewIntervalDays(wordDueAt('a', null, 3))).toBe(7);
  });

  it('has none for a word that is not learning yet', () => {
    expect(reviewIntervalDays(wordDueAt('a', null, 0))).toBeUndefined();
  });
});

describe('daysUntilNextReview', () => {
  it('counts the days of the stage a correct answer moves to', () => {
    expect(daysUntilNextReview(wordDueAt('a', null, 3), true, now)).toBe(14);
  });

  it('is one day after a wrong answer', () => {
    expect(daysUntilNextReview(wordDueAt('a', null, 4), false, now)).toBe(1);
  });

  it('is none once the last stage is answered right and the word is learned', () => {
    expect(daysUntilNextReview(wordDueAt('a', null, 5), true, now)).toBe(
      undefined,
    );
  });
});

describe('reviewTaskFor', () => {
  const idSum = (id: string) =>
    [...id].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  const gapStage = (id: string): ReviewStage => (idSum(id) % 2 === 0 ? 2 : 3);
  const orderStage = (id: string): ReviewStage => (idSum(id) % 2 === 0 ? 3 : 2);

  function stationAt(reviewStage: ReviewStage): Word {
    return {
      ...wordDueAt('bahnhof', null, reviewStage),
      lemma: 'Bahnhof',
      sentence: 'Ich warte am Bahnhof.',
    };
  }

  it('blanks the word in its sentence', () => {
    expect(reviewTaskFor(stationAt(gapStage('bahnhof')))).toEqual({
      kind: 'gap-fill',
      before: 'Ich warte am ',
      after: '.',
      answer: 'Bahnhof',
    });
  });

  it('asks for the word order on the other stages', () => {
    expect(reviewTaskFor(stationAt(orderStage('bahnhof')))).toEqual({
      kind: 'word-order',
      sentence: 'Ich warte am Bahnhof.',
    });
  });

  it('is the same task every time for the same word and stage', () => {
    const word = stationAt(gapStage('bahnhof'));
    expect(reviewTaskFor(word)).toEqual(reviewTaskFor(word));
  });

  it('falls back to word order when the sentence does not hold the word', () => {
    const word = {
      ...stationAt(gapStage('bahnhof')),
      sentence: 'Wir fahren zu den Bahnhöfen.',
    };
    expect(reviewTaskFor(word).kind).toBe('word-order');
  });
});

describe('matchesTypedAnswer', () => {
  const alternatives = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

  it('accepts the word, ignoring case and spaces around it', () => {
    expect(matchesTypedAnswer(' bahnhof ', 'Bahnhof', alternatives)).toBe(true);
  });

  it('accepts the typing alternative of a special letter', () => {
    expect(matchesTypedAnswer('Stuehle', 'Stühle', alternatives)).toBe(true);
    expect(matchesTypedAnswer('strasse', 'Straße', alternatives)).toBe(true);
  });

  it('rejects another word or a missing letter', () => {
    expect(matchesTypedAnswer('Bahnhoff', 'Bahnhof', alternatives)).toBe(false);
    expect(matchesTypedAnswer('Stule', 'Stühle', alternatives)).toBe(false);
  });
});
