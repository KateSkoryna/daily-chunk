import { bossHearts, bossXpPerItem, type BossRound } from '@daily-chunk/core';

export function seedBossRoundDetails(round: BossRound): BossRound {
  if (round.mistakes !== undefined) return round;
  const correctCount = Math.round(round.xpEarned / bossXpPerItem);
  const mistakes = round.passed ? 0 : bossHearts;
  return { ...round, correctCount, mistakes, total: correctCount + mistakes };
}
