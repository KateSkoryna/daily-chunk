import { useRouter } from 'expo-router';

import { BossListScreen } from '../../src/features/boss/BossListScreen';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

export default function BossListRoute() {
  useStartAppStore();
  const router = useRouter();
  const profile = useAppStore((state) => state.profile);
  const lessons = useAppStore((state) => state.lessons);
  const bossRounds = useAppStore((state) => state.bossRounds);

  if (!profile) return null;

  return (
    <BossListScreen
      rounds={bossRounds}
      lessons={lessons}
      onStart={(block) =>
        router.push({ pathname: '/boss/session', params: { block } })
      }
      onRepeat={(round) =>
        router.push({ pathname: '/boss/session', params: { round } })
      }
    />
  );
}
