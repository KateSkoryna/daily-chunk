import { lessonTaskTypes, type LessonTaskType } from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import type { NativeLanguage, TargetLanguage } from '@daily-chunk/languages';
import { useRouter, type Href } from 'expo-router';
import { useContext } from 'react';

import { LeaveSectionContext } from './leave-section';
import { useAndroidBack } from './use-android-back';
import { useAppStore } from '../state/use-app-store';
import { lessonStep } from './lesson-step';
import { lessonStepNames } from './lesson-step-names';

export function lessonTaskRoute(task: LessonTaskType) {
  return `/lesson/${task}` as const;
}

type LessonNavigationInput = {
  task: LessonTaskType;
  hasProgress: boolean;
  onBack?: () => void;
  nativeLanguage: NativeLanguage;
  targetLanguage: TargetLanguage;
};

export function useLessonNavigation({
  task: currentTask,
  hasProgress,
  onBack,
  nativeLanguage,
  targetLanguage,
}: LessonNavigationInput) {
  const { t } = useTranslation();
  const router = useRouter();
  const askToLeaveSection = useContext(LeaveSectionContext);

  const taskResults = useAppStore(
    (state) =>
      state.lessons.find((lesson) => lesson.completedAt === null)?.taskResults,
  );
  const doneSteps = lessonTaskTypes.flatMap((task, index) =>
    taskResults?.[task] ? [index + 1] : [],
  );
  const stepNames = lessonStepNames(t, nativeLanguage, targetLanguage).map(
    (name, index) =>
      doneSteps.includes(index + 1) ? `${name}, ${t('lesson.taskDone')}` : name,
  );
  const currentStep = lessonStep(currentTask).current;

  function leaveTo(route: Href) {
    const leave = () => router.replace(route);
    if (hasProgress) askToLeaveSection(leave);
    else leave();
  }

  function goToStep(step: number) {
    const task = lessonTaskTypes[step - 1];
    if (task && step !== currentStep) leaveTo(lessonTaskRoute(task));
  }

  function goBack() {
    if (onBack) onBack();
    else leaveTo('/lesson/overview');
  }

  useAndroidBack(goBack);

  return { stepNames, doneSteps, goToStep, goBack };
}
