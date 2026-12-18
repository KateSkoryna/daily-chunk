import type { BossRound } from './boss';
import type { ReviewLog } from './review-log';
import type { Word } from './word';

export const badgeIds = ['streak', 'articleAce', 'bossDown'] as const;

export type BadgeId = (typeof badgeIds)[number];

export const streakBadgeDays = 7;
export const articleAceAnswers = 50;
export const articleAceAccuracyPercent = 90;
export const bossDownRounds = 2;

type BadgeInput = {
  longestStreak: number;
  reviewLogs: ReviewLog[];
  words: Word[];
  bossRounds: BossRound[];
};

function articleAnswers(reviewLogs: ReviewLog[], words: Word[]): ReviewLog[] {
  const nounIds = new Set(
    words.filter((word) => word.gender !== undefined).map(({ id }) => id),
  );
  return reviewLogs
    .filter(({ source, wordId }) => source !== 'lesson' && nounIds.has(wordId))
    .sort((first, second) => first.reviewedAt.localeCompare(second.reviewedAt));
}

function passedBossRounds(bossRounds: BossRound[]): number {
  return bossRounds.filter(({ passed, isRepeat }) => passed && !isRepeat)
    .length;
}

function hasArticleAce(reviewLogs: ReviewLog[], words: Word[]): boolean {
  const answers = articleAnswers(reviewLogs, words);
  let correct = 0;
  return answers.some((answer, index) => {
    if (answer.wasCorrect) correct += 1;
    const total = index + 1;
    return (
      total >= articleAceAnswers &&
      correct * 100 >= articleAceAccuracyPercent * total
    );
  });
}

export function earnedBadges({
  longestStreak,
  reviewLogs,
  words,
  bossRounds,
}: BadgeInput): Record<BadgeId, boolean> {
  return {
    streak: longestStreak >= streakBadgeDays,
    articleAce: hasArticleAce(reviewLogs, words),
    bossDown: passedBossRounds(bossRounds) >= bossDownRounds,
  };
}

export type BadgeStatus = {
  isEarned: boolean;
  current: number;
  total: number;
};

function status(isEarned: boolean, count: number, total: number): BadgeStatus {
  const current = isEarned ? total : Math.min(count, total - 1);
  return { isEarned, current, total };
}

export function badgeStatuses(input: BadgeInput): Record<BadgeId, BadgeStatus> {
  const earned = earnedBadges(input);
  return {
    streak: status(earned.streak, input.longestStreak, streakBadgeDays),
    articleAce: status(
      earned.articleAce,
      articleAnswers(input.reviewLogs, input.words).length,
      articleAceAnswers,
    ),
    bossDown: status(
      earned.bossDown,
      passedBossRounds(input.bossRounds),
      bossDownRounds,
    ),
  };
}
