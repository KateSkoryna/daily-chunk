import type { BossRound } from '@daily-chunk/core';

import type { bossRoundTable } from './schema';

type BossRoundRow = typeof bossRoundTable.$inferSelect;

export function toBossRoundRow(round: BossRound): BossRoundRow {
  return { ...round };
}

export function toBossRound(row: BossRoundRow): BossRound {
  return { ...row };
}
