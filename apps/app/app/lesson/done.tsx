import { lessonTaskTypes } from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { SectionDoneScreen } from '../../src/features/lesson/SectionDoneScreen';
import { lessonStep } from '../../src/lib/lesson-step';
import { useAndroidBack } from '../../src/lib/use-android-back';
import { lessonTaskRoute } from '../../src/lib/use-lesson-navigation';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

export default function SectionDoneRoute() {
  useStartAppStore();
  const { t } = useTranslation();
  const router = useRouter();
  const languages = useAppStore((state) => state.profile?.languages);
  const leaveSectionReward = useAppStore((state) => state.leaveSectionReward);
  const currentReward = useAppStore((state) => state.sectionReward);
  const status = useAppStore((state) => state.status);
  const hasOpenLesson = useAppStore((state) =>
    state.lessons.some((lesson) => lesson.completedAt === null),
  );
  const [reward] = useState(currentReward);
  const hasNoReward = reward === undefined;
  const goToSections = () => router.replace('/lesson/overview');

  useEffect(() => {
    if (!hasNoReward || status !== 'ready') return;
    router.replace(hasOpenLesson ? '/lesson/overview' : '/');
  }, [hasNoReward, hasOpenLesson, router, status]);

  useAndroidBack(goToSections, hasNoReward ? false : !reward.lessonEnd);

  useEffect(() => () => leaveSectionReward(), [leaveSectionReward]);

  if (!reward || !languages) return null;

  const step = lessonStep(reward.task);

  return (
    <SectionDoneScreen
      lessonNumber={reward.lessonNumber}
      stepLabel={t('lesson.stepLabel', {
        step: step.label,
        task:
          reward.task === 'translate'
            ? t('lesson.tasks.translate', {
                from: languages.nativeLanguage.toUpperCase(),
                to: languages.targetLanguage.toUpperCase(),
              })
            : t(`lesson.tasks.${reward.task}`),
      })}
      sectionXp={reward.sectionXp}
      sectionsXp={reward.sectionsXp}
      finishedCount={reward.finishedCount}
      sectionCount={lessonTaskTypes.length}
      lessonEnd={reward.lessonEnd}
      onBack={goToSections}
      onQuit={() => router.replace('/')}
      onNext={() =>
        router.replace(reward.nextTask ? lessonTaskRoute(reward.nextTask) : '/')
      }
    />
  );
}
