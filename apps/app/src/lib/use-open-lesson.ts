import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { useAppStore } from '../state/use-app-store';

export function useOpenLesson() {
  const router = useRouter();
  const openLesson = useAppStore((state) => state.openLesson);
  const [hasFailed, setHasFailed] = useState(false);
  const isOpening = useRef(false);

  async function open(lessonId: string) {
    if (isOpening.current) return;
    isOpening.current = true;
    setHasFailed(false);
    try {
      await openLesson(lessonId);
      router.push('/lesson/overview');
    } catch {
      setHasFailed(true);
    } finally {
      isOpening.current = false;
    }
  }

  const reset = useCallback(() => setHasFailed(false), []);

  return { open, hasFailed, reset };
}
