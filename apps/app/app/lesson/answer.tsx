import {
  answerResult,
  answerTiles,
  createAnswerSession,
  expectedAnswerWord,
  isLastAnswerExercise,
  nextAnswerExercise,
  previousAnswerExercise,
  answerWords,
  recordAnswerTap,
  shouldHintAnswerWord,
  type AnswerExercise,
  type AnswerTile,
  type Lesson,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import type { NativeLanguage, TargetLanguage } from '@daily-chunk/languages';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';

import { Notice } from '../../src/components/Notice/Notice';
import { Screen } from '../../src/components/Screen/Screen';
import { TopBar } from '../../src/components/TopBar/TopBar';
import { SectionContinue } from '../../src/components/SectionContinue/SectionContinue';
import { AnswerScreen } from '../../src/features/lesson/AnswerScreen';
import { useAndroidBack } from '../../src/lib/use-android-back';
import { useLessonNavigation } from '../../src/lib/use-lesson-navigation';
import { useSectionFinish } from '../../src/lib/use-section-finish';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

type AnswerTaskProps = {
  lesson: Lesson;
  exercises: AnswerExercise[];
  nativeLanguage: NativeLanguage;
  targetLanguage: TargetLanguage;
};

function LoadedAnswerTask({
  lesson,
  exercises,
  nativeLanguage,
  targetLanguage,
}: AnswerTaskProps) {
  const router = useRouter();
  const [session, setSession] = useState(() =>
    createAnswerSession(exercises.length),
  );
  const [placedByExercise, setPlacedByExercise] = useState<AnswerTile[][]>(() =>
    exercises.map(() => []),
  );
  const placed = placedByExercise[session.index] ?? [];
  const [wrongTileId, setWrongTileId] = useState<string>();
  const navigation = useLessonNavigation({
    task: 'answer',
    hasProgress:
      placedByExercise.some((tiles) => tiles.length > 0) ||
      wrongTileId !== undefined,
    nativeLanguage,
    targetLanguage,
  });
  const exercise = exercises[session.index];
  const tiles = useMemo(
    () =>
      exercise
        ? answerTiles(exercise.answer, `${lesson.id}:${session.index}`)
        : [],
    [exercise, lesson.id, session.index],
  );
  const pool = tiles.filter(
    (tile) => !placed.some((placedTile) => placedTile.id === tile.id),
  );

  const finish = useSectionFinish({
    task: 'answer',
    result: exercises.every(
      ({ answer }, index) =>
        placedByExercise[index]?.length === answerWords(answer).length,
    )
      ? answerResult(session)
      : null,
  });

  if (!exercise) return null;

  const expectedWord = expectedAnswerWord(exercise.answer, placed.length);
  const hintTileId = shouldHintAnswerWord(session)
    ? pool.find((tile) => tile.text === expectedWord)?.id
    : undefined;

  function pressTile(id: string) {
    const tile = pool.find((candidate) => candidate.id === id);
    if (!tile) return;
    const isRight = tile.text === expectedWord;
    setSession((current) => recordAnswerTap(current, isRight));
    if (isRight) {
      setPlacedByExercise((current) =>
        current.map((tiles, index) =>
          index === session.index ? [...tiles, tile] : tiles,
        ),
      );
      setWrongTileId(undefined);
    } else {
      setWrongTileId(id);
    }
  }

  function goToQuestion(nextSession: typeof session) {
    setSession(nextSession);
    setWrongTileId(undefined);
  }

  return (
    <AnswerScreen
      continueButton={<SectionContinue {...finish} />}
      lessonNumber={lesson.number}
      xp={lesson.xpEarned}
      question={exercise.question}
      questionNumber={session.index + 1}
      questionCount={exercises.length}
      placed={placed}
      pool={pool}
      wrongTileId={wrongTileId}
      hintTileId={hintTileId}
      rightAnswer={exercise.answer}
      translation={exercise.translation}
      isLast={isLastAnswerExercise(session)}
      taskNames={navigation.stepNames}
      doneSteps={navigation.doneSteps}
      onTaskSelect={navigation.goToStep}
      onTilePress={pressTile}
      onPrevious={() => goToQuestion(previousAnswerExercise(session))}
      onNext={() => goToQuestion(nextAnswerExercise(session))}
      onBack={navigation.goBack}
      onClose={() => router.replace('/')}
    />
  );
}

function ExercisesFailed({ onBack }: { onBack: () => void }) {
  useAndroidBack(onBack);
  const { t } = useTranslation();

  return (
    <Screen className="gap-4">
      <TopBar.Action icon="back" label={t('common.back')} onPress={onBack} />
      <Notice>{t('lesson.somethingFailed')}</Notice>
    </Screen>
  );
}

export default function AnswerRoute() {
  useStartAppStore();
  const router = useRouter();
  const status = useAppStore((state) => state.status);
  const profile = useAppStore((state) => state.profile);
  const lessons = useAppStore((state) => state.lessons);
  const exercisesByLesson = useAppStore((state) => state.answerExercises);
  const loadAnswerExercises = useAppStore((state) => state.loadAnswerExercises);
  const lesson = lessons.find((candidate) => candidate.completedAt === null);
  const [hasFailed, setHasFailed] = useState(false);
  const hasNoLesson = status === 'ready' && !lesson;
  const lessonId = lesson?.id;
  const exercises = lessonId ? exercisesByLesson[lessonId] : undefined;

  useEffect(() => {
    if (hasNoLesson) router.replace('/');
  }, [hasNoLesson, router]);

  useEffect(() => {
    if (!lessonId) return;
    let isCancelled = false;
    loadAnswerExercises(lessonId).catch(() => {
      if (!isCancelled) setHasFailed(true);
    });
    return () => {
      isCancelled = true;
    };
  }, [lessonId, loadAnswerExercises]);

  const isEmpty = exercises !== undefined && exercises.length === 0;

  if (hasFailed || isEmpty) {
    return (
      <ExercisesFailed onBack={() => router.replace('/lesson/overview')} />
    );
  }
  if (!profile || !lesson || !exercises) return null;

  return (
    <LoadedAnswerTask
      key={lesson.id}
      lesson={lesson}
      exercises={exercises}
      nativeLanguage={profile.languages.nativeLanguage}
      targetLanguage={profile.languages.targetLanguage}
    />
  );
}
