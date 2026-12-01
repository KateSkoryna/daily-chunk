import {
  gapFillResult,
  type GapFillChoices,
  type GapSentence,
  type Lesson,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import type { NativeLanguage, TargetLanguage } from '@daily-chunk/languages';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { Notice } from '../../src/components/Notice/Notice';
import { Screen } from '../../src/components/Screen/Screen';
import { TopBar } from '../../src/components/TopBar/TopBar';
import { SectionContinue } from '../../src/components/SectionContinue/SectionContinue';
import { GapFillScreen } from '../../src/features/lesson/GapFillScreen';
import { useAndroidBack } from '../../src/lib/use-android-back';
import { useLessonNavigation } from '../../src/lib/use-lesson-navigation';
import { useSectionFinish } from '../../src/lib/use-section-finish';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

type GapFillTaskProps = {
  lesson: Lesson;
  sentences: GapSentence[];
  nativeLanguage: NativeLanguage;
  targetLanguage: TargetLanguage;
};

function LoadedGapFillTask({
  lesson,
  sentences,
  nativeLanguage,
  targetLanguage,
}: GapFillTaskProps) {
  const router = useRouter();
  const [choices, setChoices] = useState<GapFillChoices>([]);
  const [isChecked, setIsChecked] = useState(false);
  const navigation = useLessonNavigation({
    task: 'gap-fill',
    hasProgress: choices.some(Boolean),
    nativeLanguage,
    targetLanguage,
  });

  const finish = useSectionFinish({
    task: 'gap-fill',
    result: isChecked ? gapFillResult(sentences, choices) : null,
  });

  return (
    <GapFillScreen
      continueButton={<SectionContinue {...finish} />}
      lessonNumber={lesson.number}
      xp={lesson.xpEarned}
      exercises={sentences}
      choices={choices}
      isChecked={isChecked}
      taskNames={navigation.stepNames}
      doneSteps={navigation.doneSteps}
      onTaskSelect={navigation.goToStep}
      onChoose={(index, option) =>
        setChoices((current) => {
          const next = [...current];
          next[index] = option;
          return next;
        })
      }
      onCheck={() => setIsChecked(true)}
      onBack={navigation.goBack}
      onClose={() => router.replace('/')}
    />
  );
}

function SentencesFailed({ onBack }: { onBack: () => void }) {
  useAndroidBack(onBack);
  const { t } = useTranslation();

  return (
    <Screen className="gap-4">
      <TopBar.Action icon="back" label={t('common.back')} onPress={onBack} />
      <Notice>{t('lesson.somethingFailed')}</Notice>
    </Screen>
  );
}

export default function GapFillRoute() {
  useStartAppStore();
  const router = useRouter();
  const status = useAppStore((state) => state.status);
  const profile = useAppStore((state) => state.profile);
  const lessons = useAppStore((state) => state.lessons);
  const sentencesByLesson = useAppStore((state) => state.gapSentences);
  const loadGapSentences = useAppStore((state) => state.loadGapSentences);
  const lesson = lessons.find((candidate) => candidate.completedAt === null);
  const [hasFailed, setHasFailed] = useState(false);
  const hasNoLesson = status === 'ready' && !lesson;
  const lessonId = lesson?.id;
  const sentences = lessonId ? sentencesByLesson[lessonId] : undefined;

  useEffect(() => {
    if (hasNoLesson) router.replace('/');
  }, [hasNoLesson, router]);

  useEffect(() => {
    if (!lessonId) return;
    let isCancelled = false;
    loadGapSentences(lessonId).catch(() => {
      if (!isCancelled) setHasFailed(true);
    });
    return () => {
      isCancelled = true;
    };
  }, [lessonId, loadGapSentences]);

  const isEmpty = sentences !== undefined && sentences.length === 0;

  if (hasFailed || isEmpty) {
    return (
      <SentencesFailed onBack={() => router.replace('/lesson/overview')} />
    );
  }
  if (!profile || !lesson || !sentences) return null;

  return (
    <LoadedGapFillTask
      key={lesson.id}
      lesson={lesson}
      sentences={sentences}
      nativeLanguage={profile.languages.nativeLanguage}
      targetLanguage={profile.languages.targetLanguage}
    />
  );
}
