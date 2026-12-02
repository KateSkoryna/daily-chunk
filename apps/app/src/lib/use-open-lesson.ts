import { currentLesson } from '@daily-chunk/core';
import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { appStore, useAppStore } from '../state/use-app-store';

export function useOpenLesson() {
  const router = useRouter();
  const openLesson = useAppStore((state) => state.openLesson);
  const [hasFailed, setHasFailed] = useState(false);
  const isOpening = useRef(false);

  function open(lessonId: string) {
    if (isOpening.current) return;
    setHasFailed(false);
    const isCurrent =
      currentLesson(appStore.getState().lessons)?.id === lessonId;
    const opening = openLesson(lessonId);
    if (isCurrent) {
      router.push('/lesson/overview');
      opening.catch(() => undefined);
      return;
    }
    isOpening.current = true;
    opening
      .then(() => router.push('/lesson/overview'))
      .catch(() => setHasFailed(true))
      .finally(() => {
        isOpening.current = false;
      });
  }

  const reset = useCallback(() => setHasFailed(false), []);

  return { open, hasFailed, reset };
}
