import { useFocusEffect } from 'expo-router';
import { createContext, useCallback, useContext } from 'react';

import type { MainTabKey } from '../features/navigation/main-tabs';

type TabGuard = (tab: MainTabKey) => void;

export const TabGuardContext = createContext<(guard: TabGuard | null) => void>(
  () => undefined,
);

export function useTabGuard(guard: TabGuard) {
  const setTabGuard = useContext(TabGuardContext);

  useFocusEffect(
    useCallback(() => {
      setTabGuard(guard);
      return () => setTabGuard(null);
    }, [guard, setTabGuard]),
  );
}
