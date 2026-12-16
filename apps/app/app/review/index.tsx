import { dueWords, reviewDays } from '@daily-chunk/core';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';

import { ReviewListScreen } from '../../src/features/review/ReviewListScreen';
import { localDate } from '../../src/lib/local-date';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

export default function ReviewListRoute() {
  useStartAppStore();
  const router = useRouter();
  const words = useAppStore((state) => state.words);
  const reviewLogs = useAppStore((state) => state.reviewLogs);
  const dueCount = dueWords(words, new Date()).length;
  const days = useMemo(
    () => reviewDays(reviewLogs, (timestamp) => localDate(new Date(timestamp))),
    [reviewLogs],
  );

  return (
    <ReviewListScreen
      dueCount={dueCount}
      days={days}
      onStart={() => router.push('/review/session')}
    />
  );
}
