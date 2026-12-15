import { useTranslation } from '@daily-chunk/i18n';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeaderStats } from '../../components/HeaderStats/HeaderStats';
import { LogoBadge } from '../../components/LogoBadge/LogoBadge';
import { ScreenEdgesContext } from '../../components/Screen/screen-edges';
import { ScreenHeader } from '../../components/Screen/ScreenHeader';
import { TabBar } from '../../components/TabBar/TabBar';
import { TopBar } from '../../components/TopBar/TopBar';
import { mainTabs, type MainTabKey } from './main-tabs';

type AppFrameHeader = {
  stats?: { xp: number; streak: number };
  onOpenMenu: () => void;
};

type AppFrameProps = {
  header?: AppFrameHeader;
  hasTabBar: boolean;
  activeTab?: MainTabKey;
  onSelectTab: (tab: MainTabKey) => void;
  children: ReactNode;
};

function AppFrame({
  header,
  hasTabBar,
  activeTab,
  onSelectTab,
  children,
}: AppFrameProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1">
      {header ? (
        <ScreenHeader>
          <TopBar
            left={
              <TopBar.Action
                icon="menu"
                label={t('nav.menu')}
                onPress={header.onOpenMenu}
              />
            }
            center={<LogoBadge accessibilityLabel={t('app.name')} />}
            right={
              header.stats ? (
                <HeaderStats
                  xp={header.stats.xp}
                  xpLabel={t('stats.xp')}
                  streakLabel={t('stats.streak', {
                    count: header.stats.streak,
                  })}
                />
              ) : null
            }
          />
        </ScreenHeader>
      ) : null}
      <ScreenEdgesContext.Provider value={{ top: !header, bottom: !hasTabBar }}>
        <View className="flex-1">{children}</View>
      </ScreenEdgesContext.Provider>
      {hasTabBar ? (
        <TabBar
          tabs={mainTabs(t)}
          activeKey={activeTab}
          onSelect={(key) => onSelectTab(key as MainTabKey)}
          accessibilityLabel={t('nav.main')}
          bottomInset={insets.bottom}
        />
      ) : null}
    </View>
  );
}

export { AppFrame };
export type { AppFrameHeader, AppFrameProps };
