import { describe, expect, it } from 'vitest';

import { badgeStatuses, earnedBadges } from './badges';
import type { BossRound } from './boss';
import type { ReviewLog } from './review-log';
import type { Word } from './word';

function makeWord(id: string, gender?: Word['gender']): Word {
  return {
    id,
    targetLanguage: 'de',
    lemma: id,
    partOfSpeech: gender ? 'noun' : 'verb',
    gender,
    sentence: '',
    sentenceTranslations: {},
    translations: {},
    reviewStage: 1,
    nextReviewAt: '2026-11-20T10:00:00.000Z',
    learnedAt: null,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
  };
}

function makeLog(
  index: number,
  wasCorrect: boolean,
  wordId = 'noun',
  source: ReviewLog['source'] = 'review',
): ReviewLog {
  return {
    id: `log-${index}`,
    wordId,
    source,
    wasCorrect,
    stageBefore: 1,
    stageAfter: 2,
    reviewedAt: new Date(Date.UTC(2026, 10, 1, 0, index)).toISOString(),
  };
}

function makeRound(passed: boolean, isRepeat = false): BossRound {
  return {
    id: `round-${Math.random()}`,
    lessonIds: [],
    passed,
    xpEarned: 0,
    finishedAt: '2026-11-20T10:00:00.000Z',
    isRepeat,
  };
}

const words = [makeWord('noun', 'masc'), makeWord('verb')];
const none = { longestStreak: 0, reviewLogs: [], words, bossRounds: [] };

describe('earnedBadges', () => {
  it('earns the 7-day streak at a longest streak of 7', () => {
    expect(earnedBadges({ ...none, longestStreak: 6 }).streak).toBe(false);
    expect(earnedBadges({ ...none, longestStreak: 7 }).streak).toBe(true);
  });

  it('earns Article Ace at 50 article answers with 90% right', () => {
    const logs = Array.from({ length: 50 }, (_, index) =>
      makeLog(index, index >= 5),
    );
    expect(earnedBadges({ ...none, reviewLogs: logs }).articleAce).toBe(true);
    expect(
      earnedBadges({ ...none, reviewLogs: logs.slice(0, 49) }).articleAce,
    ).toBe(false);
  });

  it('does not earn Article Ace below 90%', () => {
    const logs = Array.from({ length: 50 }, (_, index) =>
      makeLog(index, index >= 6),
    );
    expect(earnedBadges({ ...none, reviewLogs: logs }).articleAce).toBe(false);
  });

  it('counts only Review and Boss answers on words with an article', () => {
    const lessonLogs = Array.from({ length: 50 }, (_, index) =>
      makeLog(index, true, 'noun', 'lesson'),
    );
    const verbLogs = Array.from({ length: 50 }, (_, index) =>
      makeLog(index, true, 'verb'),
    );
    expect(
      earnedBadges({ ...none, reviewLogs: [...lessonLogs, ...verbLogs] })
        .articleAce,
    ).toBe(false);
  });

  it('keeps Article Ace once earned when later answers are wrong', () => {
    const logs = [
      ...Array.from({ length: 50 }, (_, index) => makeLog(index, true)),
      ...Array.from({ length: 30 }, (_, index) => makeLog(50 + index, false)),
    ];
    expect(earnedBadges({ ...none, reviewLogs: logs }).articleAce).toBe(true);
  });

  it('earns Boss 2 down with 2 passed rounds, not failed or repeated ones', () => {
    expect(
      earnedBadges({
        ...none,
        bossRounds: [makeRound(true), makeRound(false)],
      }).bossDown,
    ).toBe(false);
    expect(
      earnedBadges({
        ...none,
        bossRounds: [makeRound(true), makeRound(true, true)],
      }).bossDown,
    ).toBe(false);
    expect(
      earnedBadges({
        ...none,
        bossRounds: [makeRound(true), makeRound(true)],
      }).bossDown,
    ).toBe(true);
  });
});

describe('badgeStatuses', () => {
  it('counts towards each badge and caps below the goal until earned', () => {
    const logs = Array.from({ length: 50 }, (_, index) =>
      makeLog(index, index >= 10),
    );
    const statuses = badgeStatuses({
      longestStreak: 3,
      reviewLogs: logs,
      words,
      bossRounds: [makeRound(true), makeRound(true, true)],
    });
    expect(statuses.streak).toEqual({ isEarned: false, current: 3, total: 7 });
    expect(statuses.articleAce).toEqual({
      isEarned: false,
      current: 49,
      total: 50,
    });
    expect(statuses.bossDown).toEqual({
      isEarned: false,
      current: 1,
      total: 2,
    });
  });

  it('shows a full count once a badge is earned', () => {
    const statuses = badgeStatuses({ ...none, longestStreak: 12 });
    expect(statuses.streak).toEqual({ isEarned: true, current: 7, total: 7 });
  });
});
