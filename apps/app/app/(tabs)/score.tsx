import { badgeStatuses, finishedLessons } from '@daily-chunk/core';

import { ScoreScreen } from '../../src/features/score/ScoreScreen';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

export default function ScoreTab() {
  useStartAppStore();
  const profile = useAppStore((state) => state.profile);
  const lessons = useAppStore((state) => state.lessons);
  const words = useAppStore((state) => state.words);
  const reviewLogs = useAppStore((state) => state.reviewLogs);
  const bossRounds = useAppStore((state) => state.bossRounds);

  if (!profile) return null;

  return (
    <ScoreScreen
      lessonCount={finishedLessons(lessons).length}
      badges={badgeStatuses({
        longestStreak: profile.longestStreak,
        reviewLogs,
        words,
        bossRounds,
      })}
    />
  );
}
