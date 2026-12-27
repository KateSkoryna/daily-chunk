import '../global.css';

import { Handjet_400Regular } from '@expo-google-fonts/handjet';
import {
  IBMPlexSans_400Regular,
  IBMPlexSans_600SemiBold,
} from '@expo-google-fonts/ibm-plex-sans';
import { RussoOne_400Regular } from '@expo-google-fonts/russo-one';
import {
  createI18n,
  defaultAppLanguage,
  I18nextProvider,
  pickAppLanguage,
  useTranslation,
} from '@daily-chunk/i18n';
import Constants from 'expo-constants';
import { useFonts } from 'expo-font';
import { getLocales } from 'expo-localization';
import { PortalHost } from '@rn-primitives/portal';
import {
  DarkTheme,
  Stack,
  ThemeProvider,
  usePathname,
  useRouter,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { rem } from 'nativewind';
import * as SplashScreen from 'expo-splash-screen';
import {
  finishedLessons,
  bossRoundBlocks,
  dueWords,
  rankFor,
  totalXp,
} from '@daily-chunk/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { profileDisplay } from '../src/features/account/profile-display';
import { rankNameKeys } from '../src/features/score/score-keys';
import { AppFrame } from '../src/features/navigation/AppFrame';
import {
  MainMenu,
  type DrawerHref,
  type MenuAction,
} from '../src/features/navigation/MainMenu';
import {
  mainTabHrefs,
  type MainTabKey,
} from '../src/features/navigation/main-tabs';
import { useMenu } from '../src/features/navigation/menu-context';
import { useOpenTab } from '../src/features/navigation/use-open-tab';
import { TabGuardContext } from '../src/lib/tab-guard';
import { finishOpenLesson } from '../src/state/finish-open-lesson';
import {
  appStore,
  useAppStore,
  useStartAppStore,
} from '../src/state/use-app-store';
import { getStorage } from '../src/storage/app-storage';

const transparentNavigationTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: 'transparent' },
};

const i18n = createI18n(defaultAppLanguage);

SplashScreen.preventAutoHideAsync();
rem.set(16);

const tabPaths: string[] = Object.values(mainTabHrefs);
const pathsWithHeader = [
  ...tabPaths,
  '/word-bank',
  '/review',
  '/review/session',
  '/account',
  '/boss',
  '/boss/session',
  '/settings',
];

function StartAppStore() {
  useStartAppStore();
  return null;
}

function Pages() {
  const pathname = usePathname();
  const openTab = useOpenTab();
  const { openMenu } = useMenu();
  const profile = useAppStore((state) => state.profile);
  const lessons = useAppStore((state) => state.lessons);
  const bossRounds = useAppStore((state) => state.bossRounds);
  const tabGuard = useRef<((tab: MainTabKey) => void) | null>(null);
  const setTabGuard = useCallback(
    (guard: ((tab: MainTabKey) => void) | null) => {
      tabGuard.current = guard;
    },
    [],
  );
  const activeTab = (Object.keys(mainTabHrefs) as MainTabKey[]).find(
    (tab) => mainTabHrefs[tab] === pathname,
  );

  return (
    <TabGuardContext.Provider value={setTabGuard}>
      {pathsWithHeader.includes(pathname) ? <StartAppStore /> : null}
      <AppFrame
        header={
          pathsWithHeader.includes(pathname)
            ? {
                stats: profile && {
                  xp: totalXp(lessons, bossRounds),
                  streak: profile.currentStreak,
                },
                onOpenMenu: openMenu,
              }
            : undefined
        }
        hasTabBar={!pathname.startsWith('/dev')}
        activeTab={activeTab}
        onSelectTab={(tab) => (tabGuard.current ?? openTab)(tab)}
      >
        <Stack screenOptions={{ headerShown: false }} />
      </AppFrame>
    </TabGuardContext.Provider>
  );
}

function PagesWithMenu() {
  const { t } = useTranslation();
  const profile = useAppStore((state) => state.profile);
  const lessons = useAppStore((state) => state.lessons);
  const words = useAppStore((state) => state.words);
  const bossRounds = useAppStore((state) => state.bossRounds);
  const router = useRouter();
  const pathname = usePathname();

  function openPage(href: DrawerHref) {
    if (href === pathname) return;
    if (tabPaths.includes(pathname)) router.push(href);
    else router.replace(href);
  }

  const developmentActions: MenuAction[] = [
    {
      key: 'reset-sections',
      label: t('menu.resetSections'),
      icon: 'retry',
      onPress: () => {
        void appStore
          .getState()
          .resetLessonProgress()
          .then(() => router.replace('/'));
      },
    },
    {
      key: 'finish-lesson',
      label: t('menu.finishLesson'),
      icon: 'check',
      onPress: () => {
        void finishOpenLesson(appStore.getState).then(() =>
          router.replace('/'),
        );
      },
    },
    {
      key: 'add-finished-lessons',
      label: t('menu.addFinishedLessons'),
      icon: 'check',
      onPress: () => {
        void appStore
          .getState()
          .addFinishedLessons(4)
          .then(() => router.replace('/'));
      },
    },
    {
      key: 'seed-old-boss-rounds',
      label: t('menu.seedOldBossRounds'),
      icon: 'check',
      onPress: () => {
        void appStore
          .getState()
          .seedOldBossRounds()
          .then(() => router.replace('/boss'));
      },
    },
  ];

  const shown = profileDisplay(profile?.name ?? '', {
    name: t('account.noName'),
    initial: t('account.noInitial'),
  });
  const readyBossRounds = bossRoundBlocks(lessons, bossRounds).length;
  const menuProfile = profile && {
    ...shown,
    status: t(rankNameKeys[rankFor(finishedLessons(lessons).length).rank - 1]!),
  };

  return (
    <MainMenu
      onSelect={openPage}
      profile={menuProfile ?? undefined}
      badges={{
        review: dueWords(words, new Date()).length > 0 ? '1' : undefined,
        boss: readyBossRounds > 0 ? String(readyBossRounds) : undefined,
      }}
      versionLabel={
        Constants.expoConfig?.version
          ? t('menu.version', { version: Constants.expoConfig.version })
          : undefined
      }
      extraActions={__DEV__ ? developmentActions : []}
    >
      <Pages />
    </MainMenu>
  );
}

export default function RootLayout() {
  const [areFontsLoaded, fontError] = useFonts({
    RussoOne_400Regular,
    Handjet_400Regular,
    IBMPlexSans_400Regular,
    IBMPlexSans_600SemiBold,
  });

  const [isAppLanguageApplied, setIsAppLanguageApplied] = useState(false);

  useEffect(() => {
    const deviceLanguage = pickAppLanguage(
      getLocales().map((locale) => locale.languageCode),
    );
    getStorage()
      .then((storage) => storage.profile.get())
      .then((profile) => profile?.appLanguage)
      .catch(() => undefined)
      .then((savedLanguage) =>
        i18n.changeLanguage(savedLanguage ?? deviceLanguage),
      )
      .catch(() => undefined)
      .then(() => setIsAppLanguageApplied(true));
  }, []);

  useEffect(() => {
    if (areFontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [areFontsLoaded, fontError]);

  if ((!areFontsLoaded && !fontError) || !isAppLanguageApplied) {
    return null;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <KeyboardProvider
        statusBarTranslucent
        navigationBarTranslucent
        preserveEdgeToEdge
      >
        <ThemeProvider value={transparentNavigationTheme}>
          <View className="flex-1 bg-background">
            <StatusBar style="light" />
            <PagesWithMenu />
            <PortalHost />
          </View>
        </ThemeProvider>
      </KeyboardProvider>
    </I18nextProvider>
  );
}
