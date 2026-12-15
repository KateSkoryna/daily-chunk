import { wordsForLesson } from '@daily-chunk/core';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { LeaveDialog } from '../src/features/navigation/LeaveDialog';
import type { MainTabKey } from '../src/features/navigation/main-tabs';
import { useOpenTab } from '../src/features/navigation/use-open-tab';
import { useTabGuard } from '../src/lib/tab-guard';
import { ConfirmScreen } from '../src/features/words/ConfirmScreen';
import { useAppStore, useStartAppStore } from '../src/state/use-app-store';

export default function ConfirmRoute() {
  useStartAppStore();
  const router = useRouter();
  const openTab = useOpenTab();
  const [askedTab, setAskedTab] = useState<MainTabKey | null>(null);
  useTabGuard(setAskedTab);
  const status = useAppStore((state) => state.status);
  const profile = useAppStore((state) => state.profile);
  const words = useAppStore((state) => state.words);
  const pluralInput = useAppStore((state) => state.pluralInput);
  const startLesson = useAppStore((state) => state.startLesson);
  const isStarting = useRef(false);
  const typedWordIds = useAppStore((state) => state.typedWordIds);
  const lessons = useAppStore((state) => state.lessons);
  const takenWordIds = useAppStore((state) => state.takenWordIds);
  const todayWords = wordsForLesson(words, lessons, typedWordIds);

  const hasNoWords = status === 'ready' && todayWords.length === 0;

  useFocusEffect(
    useCallback(() => {
      if (hasNoWords) router.replace('/');
    }, [hasNoWords, router]),
  );

  if (!profile || todayWords.length === 0) return null;

  function goHome() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  async function beginLesson() {
    if (isStarting.current) return;
    isStarting.current = true;
    try {
      await startLesson();
      router.push('/lesson/overview');
    } finally {
      isStarting.current = false;
    }
  }

  return (
    <>
      <ConfirmScreen
        words={todayWords}
        nativeLanguage={profile.languages.nativeLanguage}
        pluralInput={pluralInput}
        takenWords={words.filter((word) => takenWordIds.includes(word.id))}
        onBack={goHome}
        onStartLesson={beginLesson}
        onAddMore={goHome}
      />
      <LeaveDialog
        scope="words"
        isOpen={askedTab !== null}
        onLeave={() => {
          if (askedTab) openTab(askedTab);
        }}
        onClose={() => setAskedTab(null)}
      />
    </>
  );
}
