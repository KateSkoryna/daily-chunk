import { bossRepeatIdPrefix, type BossRound } from '@daily-chunk/core';

import type { bossRoundTable } from './schema';

type BossRoundRow = typeof bossRoundTable.$inferSelect;

export function toBossRoundRow(round: BossRound): BossRoundRow {
  const { isRepeat: _isRepeat, ...saved } = round;
  return {
    ...saved,
    correctCount: round.correctCount ?? null,
    mistakes: round.mistakes ?? null,
    total: round.total ?? null,
  };
}

export function toBossRound(row: BossRoundRow): BossRound {
  const { correctCount, mistakes, total, ...saved } = row;
  return {
    ...saved,
    ...(correctCount === null ? {} : { correctCount }),
    ...(mistakes === null ? {} : { mistakes }),
    ...(total === null ? {} : { total }),
    ...(row.id.startsWith(bossRepeatIdPrefix) ? { isRepeat: true } : {}),
  };
}
