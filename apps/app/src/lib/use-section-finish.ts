import type { LessonTaskType, TaskResult } from '@daily-chunk/core';
import { useRouter } from 'expo-router';
import { useContext, useEffect, useRef, useState } from 'react';

import { useAppStore } from '../state/use-app-store';
import { LessonPauseContext } from './lesson-pause';
import { lessonTaskRoute } from './use-lesson-navigation';

type SectionFinishInput = {
  task: LessonTaskType;
  result: TaskResult | null;
};

export function useSectionFinish({
  task,
  result: newResult,
}: SectionFinishInput) {
  const savedResult = useAppStore(
    (state) =>
      state.lessons.find((lesson) => lesson.completedAt === null)?.taskResults[
        task
      ],
  );
  const result = newResult ?? savedResult ?? null;
  const router = useRouter();
  const finishSection = useAppStore((state) => state.finishSection);
  const leaveSectionReward = useAppStore((state) => state.leaveSectionReward);
  const [hasFailed, setHasFailed] = useState(false);
  const isPaused = useContext(LessonPauseContext);
  const isPausedNow = useRef(isPaused);
  const isMounted = useRef(true);
  const isSaving = useRef(false);

  useEffect(() => {
    isPausedNow.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  async function onContinue() {
    if (!result || isSaving.current) return;
    isSaving.current = true;
    setHasFailed(false);
    try {
      const outcome = await finishSection(task, result);
      if (!isMounted.current) {
        leaveSectionReward(task);
        return;
      }
      if (isPausedNow.current) return;
      router.replace(
        typeof outcome === 'string' ? lessonTaskRoute(outcome) : '/lesson/done',
      );
    } catch {
      setHasFailed(true);
    } finally {
      isSaving.current = false;
    }
  }

  return { isReady: result !== null, hasFailed, onContinue };
}
