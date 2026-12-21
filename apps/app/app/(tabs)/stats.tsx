import { StatsScreen } from '../../src/features/stats/StatsScreen';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

export default function StatsTab() {
  useStartAppStore();
  const profile = useAppStore((state) => state.profile);
  const words = useAppStore((state) => state.words);
  const reviewLogs = useAppStore((state) => state.reviewLogs);
  const lessons = useAppStore((state) => state.lessons);

  if (!profile) return null;

  return (
    <StatsScreen
      words={words}
      reviewLogs={reviewLogs}
      lessons={lessons}
      targetLanguage={profile.languages.targetLanguage}
      nativeLanguage={profile.languages.nativeLanguage}
      now={new Date()}
    />
  );
}
