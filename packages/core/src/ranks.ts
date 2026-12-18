export const lessonsPerRank = 10;
export const rankCount = 8;

export type RankProgress = {
  rank: number;
  startsAt: number;
  lessonsIntoRank: number;
  lessonsToNext: number | undefined;
};

export function rankStart(rank: number): number {
  return (rank - 1) * lessonsPerRank;
}

export function rankFor(lessonCount: number): RankProgress {
  const count = Math.max(0, lessonCount);
  const rank = Math.min(Math.floor(count / lessonsPerRank) + 1, rankCount);
  const startsAt = rankStart(rank);
  return {
    rank,
    startsAt,
    lessonsIntoRank: Math.min(count - startsAt, lessonsPerRank),
    lessonsToNext: rank < rankCount ? rankStart(rank + 1) - count : undefined,
  };
}
