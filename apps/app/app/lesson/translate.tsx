import {
  translateResult,
  type LanguagePair,
  type Lesson,
  type TranslationCheckResponse,
  type TranslationPrompt,
  type Word,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Notice } from '../../src/components/Notice/Notice';
import { Screen } from '../../src/components/Screen/Screen';
import { TopBar } from '../../src/components/TopBar/TopBar';
import {
  TranslateScreen,
  type TranslateFeedback,
} from '../../src/features/lesson/TranslateScreen';
import { useLessonNavigation } from '../../src/lib/use-lesson-navigation';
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
  const saveTaskResult = useAppStore((state) => state.saveTaskResult);
  const checkTranslation = useAppStore((state) => state.checkTranslation);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<TranslateFeedback | null>(null);
  const [outcomes, setOutcomes] = useState<SentenceOutcome[]>(() =>
    prompts.map(() => 'unchecked'),
  );
  const [isChecking, setIsChecking] = useState(false);
  const [hasCheckFailed, setHasCheckFailed] = useState(false);
  const navigation = useLessonNavigation({
    task: 'translate',
    ...languages,
  });
  const isMoving = useRef(false);
  const isCheckRunning = useRef(false);
  const hasFinished = useRef(false);
  const prompt = prompts[index];

  useFocusEffect(
    useCallback(() => {
      if (!hasFinished.current) return;
      hasFinished.current = false;
      isMoving.current = false;
      setIndex(0);
      setAnswer('');
      setFeedback(null);
      setOutcomes(prompts.map(() => 'unchecked'));
      setHasCheckFailed(false);
    }, [prompts]),
  );

  if (!prompt) return null;

  const wordsToUse = prompt.wordIds.flatMap((wordId) =>
    words.filter((word) => word.id === wordId),
  );
  const isLast = index === prompts.length - 1;
  const areAllSentencesChecked = outcomes.every(
    (outcome) => outcome !== 'unchecked',
  );

  async function check() {
    if (!prompt || isCheckRunning.current) return;
    isCheckRunning.current = true;
    setIsChecking(true);
    setHasCheckFailed(false);
    try {
      const response = await checkTranslation(prompt.prompt, answer);
      const nextFeedback = feedbackFrom(response);
      setFeedback(nextFeedback);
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
    setAnswer('');
    setFeedback(null);
    setHasCheckFailed(false);
  }

  async function finish() {
    if (isMoving.current || !areAllSentencesChecked) return;
    isMoving.current = true;
    try {
      await saveTaskResult(
        'translate',
        translateResult(outcomes.map((outcome) => outcome === 'solved')),
      );
      hasFinished.current = true;
      router.push('/lesson/done');
    } catch {
      isMoving.current = false;
    }
  }

  return (
    <TranslateScreen
      lessonNumber={lesson.number}
      xp={lesson.xpEarned}
      nativeLanguage={languages.nativeLanguage}
      targetLanguage={languages.targetLanguage}
      prompt={prompt.prompt}
      sentenceNumber={index + 1}
      sentenceCount={prompts.length}
      isLast={isLast}
      isSentenceChecked={outcomes[index] !== 'unchecked'}
      areAllSentencesChecked={areAllSentencesChecked}
      wordsToUse={wordsToUse}
      answer={answer}
      feedback={feedback}
      isChecking={isChecking}
      hasCheckFailed={hasCheckFailed}
      taskNames={navigation.stepNames}
      onTaskSelect={navigation.goToStep}
      onAnswerChange={(text) => {
        if (isCheckRunning.current) return;
        setAnswer(text);
        setFeedback(null);
      }}
      onCheck={check}
      onNextSentence={goToNextSentence}
      onFinish={finish}
      onBack={navigation.goBack}
      onClose={() => router.replace('/')}
    />
  );
}

function PromptsFailed({ onBack }: { onBack: () => void }) {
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
    return <PromptsFailed onBack={() => router.replace('/lesson/gap-fill')} />;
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
