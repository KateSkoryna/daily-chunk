import { usePathname, useRouter } from 'expo-router';
import { useCallback } from 'react';

import { mainTabHrefs, type MainTabKey } from './main-tabs';

const tabPaths: string[] = Object.values(mainTabHrefs);

export function useOpenTab() {
  const router = useRouter();
  const isOnTab = tabPaths.includes(usePathname());

  return useCallback(
    (tab: MainTabKey) => {
      if (isOnTab) router.navigate(mainTabHrefs[tab]);
      else router.dismissTo(mainTabHrefs[tab]);
    },
    [isOnTab, router],
  );
}
