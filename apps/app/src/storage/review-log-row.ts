import type { ReviewLog } from '@daily-chunk/core';

import type { reviewLogTable } from './schema';

type ReviewLogRow = typeof reviewLogTable.$inferSelect;

export function toReviewLogRow(log: ReviewLog): ReviewLogRow {
  return { ...log };
}

export function toReviewLog(row: ReviewLogRow): ReviewLog {
  return { ...row };
}
