import {
  gapFillResult,
  type GapFillChoices,
  type GapSentence,
  type Lesson,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import type { NativeLanguage } from '@daily-chunk/languages';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Notice } from '../../src/components/Notice/Notice';
import { Screen } from '../../src/components/Screen/Screen';
import { TopBar } from '../../src/components/TopBar/TopBar';
import { GapFillScreen } from '../../src/features/lesson/GapFillScreen';
import { useLessonNavigation } from '../../src/lib/use-lesson-navigation';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

type GapFillTaskProps = {
  lesson: Lesson;
  sentences: GapSentence[];
  nativeLanguage: NativeLanguage;
};

function LoadedGapFillTask({
  lesson,
  sentences,
  nativeLanguage,
}: GapFillTaskProps) {
  const router = useRouter();
  const saveTaskResult = useAppStore((state) => state.saveTaskResult);
  const [choices, setChoices] = useState<GapFillChoices>([]);
  const [isChecked, setIsChecked] = useState(false);
  const navigation = useLessonNavigation({
    task: 'gap-fill',
    nativeLanguage,
    targetLanguage: 'de',
  });
  const isMoving = useRef(false);
  const hasFinished = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (!hasFinished.current) return;
      hasFinished.current = false;
      isMoving.current = false;
      setChoices([]);
      setIsChecked(false);
    }, []),
  );

  async function goNext() {
    if (isMoving.current) return;
    isMoving.current = true;
    try {
      await saveTaskResult('gap-fill', gapFillResult(sentences, choices));
      hasFinished.current = true;
      router.push('/lesson/translate');
    } catch {
      isMoving.current = false;
    }
  }

  return (
    <GapFillScreen
      lessonNumber={lesson.number}
      xp={lesson.xpEarned}
      exercises={sentences}
      choices={choices}
      isChecked={isChecked}
      taskNames={navigation.stepNames}
      onTaskSelect={navigation.goToStep}
      onChoose={(index, option) =>
        setChoices((current) => {
          const next = [...current];
          next[index] = option;
          return next;
        })
      }
      onCheck={() => setIsChecked(true)}
      onContinue={goNext}
      onBack={navigation.goBack}
      onClose={() => router.replace('/')}
    />
  );
}

function SentencesFailed({ onBack }: { onBack: () => void }) {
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
    return <SentencesFailed onBack={() => router.replace('/lesson/answer')} />;
  }
  if (!profile || !lesson || !sentences) return null;

  return (
    <LoadedGapFillTask
      key={lesson.id}
      lesson={lesson}
      sentences={sentences}
      nativeLanguage={profile.languages.nativeLanguage}
    />
  );
}
