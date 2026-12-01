import {
  translateResult,
  type LanguagePair,
  type Lesson,
  type TranslationCheckResponse,
  type TranslationPrompt,
  type Word,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { Notice } from '../../src/components/Notice/Notice';
import { Screen } from '../../src/components/Screen/Screen';
import { TopBar } from '../../src/components/TopBar/TopBar';
import { SectionContinue } from '../../src/components/SectionContinue/SectionContinue';
import {
  TranslateScreen,
  type TranslateFeedback,
} from '../../src/features/lesson/TranslateScreen';
import { useAndroidBack } from '../../src/lib/use-android-back';
import { useLessonNavigation } from '../../src/lib/use-lesson-navigation';
import { useSectionFinish } from '../../src/lib/use-section-finish';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

type TranslateTaskProps = {
  lesson: Lesson;
  prompts: TranslationPrompt[];
  words: Word[];
  languages: LanguagePair;
};

type SentenceOutcome = 'unchecked' | 'solved' | 'missed';

function feedbackFrom(response: TranslationCheckResponse): TranslateFeedback {
  if (response.isCorrect) return { status: 'correct' };
  if (!response.correction) throw new Error('A wrong answer needs its fix');
  return { status: 'almost', ...response.correction };
}

function LoadedTranslateTask({
  lesson,
  prompts,
  words,
  languages,
}: TranslateTaskProps) {
  const router = useRouter();
  const checkTranslation = useAppStore((state) => state.checkTranslation);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(() => prompts.map(() => ''));
  const [feedbacks, setFeedbacks] = useState<(TranslateFeedback | null)[]>(() =>
    prompts.map(() => null),
  );
  const answer = answers[index] ?? '';
  const feedback = feedbacks[index] ?? null;
  const [outcomes, setOutcomes] = useState<SentenceOutcome[]>(() =>
    prompts.map(() => 'unchecked'),
  );
  const [isChecking, setIsChecking] = useState(false);
  const [hasCheckFailed, setHasCheckFailed] = useState(false);
  const navigation = useLessonNavigation({
    task: 'translate',
    hasProgress:
      answers.some((typed) => typed.trim() !== '') ||
      outcomes.some((outcome) => outcome !== 'unchecked'),
    ...languages,
  });
  const isCheckRunning = useRef(false);
  const prompt = prompts[index];

  const areAllSentencesChecked = outcomes.every(
    (outcome) => outcome !== 'unchecked',
  );

  const finish = useSectionFinish({
    task: 'translate',
    result:
      areAllSentencesChecked && !isChecking
        ? translateResult(outcomes.map((outcome) => outcome === 'solved'))
        : null,
  });

  if (!prompt) return null;

  const wordsToUse = prompt.wordIds.flatMap((wordId) =>
    words.filter((word) => word.id === wordId),
  );
  const isLast = index === prompts.length - 1;

  async function check() {
    if (!prompt || isCheckRunning.current) return;
    isCheckRunning.current = true;
    setIsChecking(true);
    setHasCheckFailed(false);
    try {
      const response = await checkTranslation(prompt.prompt, answer);
      const nextFeedback = feedbackFrom(response);
      setFeedbacks((current) =>
        current.map((shown, position) =>
          position === index ? nextFeedback : shown,
        ),
      );
      setOutcomes((current) =>
        current.map((outcome, position) =>
          position !== index || outcome === 'solved'
            ? outcome
            : nextFeedback.status === 'correct'
              ? 'solved'
              : 'missed',
        ),
      );
    } catch {
      setHasCheckFailed(true);
    } finally {
      isCheckRunning.current = false;
      setIsChecking(false);
    }
  }

  function goToNextSentence() {
    if (isLast || outcomes[index] === 'unchecked') return;
    setIndex(index + 1);
    setHasCheckFailed(false);
  }

  function goToPreviousSentence() {
    if (index === 0) return;
    setIndex(index - 1);
    setHasCheckFailed(false);
  }

  return (
    <TranslateScreen
      continueButton={<SectionContinue {...finish} />}
      lessonNumber={lesson.number}
      xp={lesson.xpEarned}
      nativeLanguage={languages.nativeLanguage}
      targetLanguage={languages.targetLanguage}
      prompt={prompt.prompt}
      sentenceNumber={index + 1}
      sentenceCount={prompts.length}
      isLast={isLast}
      isSentenceChecked={outcomes[index] !== 'unchecked'}
      wordsToUse={wordsToUse}
      answer={answer}
      feedback={feedback}
      isChecking={isChecking}
      hasCheckFailed={hasCheckFailed}
      taskNames={navigation.stepNames}
      doneSteps={navigation.doneSteps}
      onTaskSelect={navigation.goToStep}
      onAnswerChange={(text) => {
        if (isCheckRunning.current) return;
        setAnswers((current) =>
          current.map((typed, position) => (position === index ? text : typed)),
        );
        setFeedbacks((current) =>
          current.map((shown, position) => (position === index ? null : shown)),
        );
      }}
      onCheck={check}
      onPreviousSentence={goToPreviousSentence}
      onNextSentence={goToNextSentence}
      onBack={navigation.goBack}
      onClose={() => router.replace('/')}
    />
  );
}

function PromptsFailed({ onBack }: { onBack: () => void }) {
  useAndroidBack(onBack);
  const { t } = useTranslation();

  return (
    <Screen className="gap-4">
      <TopBar.Action icon="back" label={t('common.back')} onPress={onBack} />
      <Notice>{t('lesson.somethingFailed')}</Notice>
    </Screen>
  );
}

export default function TranslateRoute() {
  useStartAppStore();
  const router = useRouter();
  const status = useAppStore((state) => state.status);
  const profile = useAppStore((state) => state.profile);
  const lessons = useAppStore((state) => state.lessons);
  const words = useAppStore((state) => state.words);
  const promptsByLesson = useAppStore((state) => state.translationPrompts);
  const loadTranslationPrompts = useAppStore(
    (state) => state.loadTranslationPrompts,
  );
  const lesson = lessons.find((candidate) => candidate.completedAt === null);
  const [hasFailed, setHasFailed] = useState(false);
  const hasNoLesson = status === 'ready' && !lesson;
  const lessonId = lesson?.id;
  const prompts = lessonId ? promptsByLesson[lessonId] : undefined;

  useEffect(() => {
    if (hasNoLesson) router.replace('/');
  }, [hasNoLesson, router]);

  useEffect(() => {
    if (!lessonId) return;
    let isCancelled = false;
    loadTranslationPrompts(lessonId).catch(() => {
      if (!isCancelled) setHasFailed(true);
    });
    return () => {
      isCancelled = true;
    };
  }, [lessonId, loadTranslationPrompts]);

  const isEmpty = prompts !== undefined && prompts.length === 0;

  if (hasFailed || isEmpty) {
    return <PromptsFailed onBack={() => router.replace('/lesson/overview')} />;
  }
  if (!profile || !lesson || !prompts) return null;

  return (
    <LoadedTranslateTask
      key={lesson.id}
      lesson={lesson}
      prompts={prompts}
      words={words}
      languages={profile.languages}
    />
  );
}
