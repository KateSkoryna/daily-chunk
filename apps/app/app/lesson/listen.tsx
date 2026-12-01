import {
  createListenSession,
  goToListenPhrase,
  isFirstListenPhrase,
  isLastListenPhrase,
  isListenFinished,
  listenResult,
  maxListenRepeats,
  nextListenPhrase,
  previousListenPhrase,
  recordListenPlayed,
  recordListenRepeat,
  type Lesson,
  type Word,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import type { NativeLanguage, TargetLanguage } from '@daily-chunk/languages';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { SectionContinue } from '../../src/components/SectionContinue/SectionContinue';
import { ListenScreen } from '../../src/features/lesson/ListenScreen';
import { useSpokenPhrase } from '../../src/lib/use-spoken-phrase';
import { useLessonNavigation } from '../../src/lib/use-lesson-navigation';
import { useSectionFinish } from '../../src/lib/use-section-finish';
import { useVoiceRecorder } from '../../src/lib/use-voice-recorder';
import { waveformBars } from '../../src/lib/waveform-bars';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

const speeds = [0.75, 1];

type ListenTaskProps = {
  lesson: Lesson;
  words: Word[];
  nativeLanguage: NativeLanguage;
  targetLanguage: TargetLanguage;
};

function ListenTask({
  lesson,
  words,
  nativeLanguage,
  targetLanguage,
}: ListenTaskProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [session, setSession] = useState(() =>
    createListenSession(lesson.wordIds),
  );
  const [speedIndex, setSpeedIndex] = useState(0);
  const recorder = useVoiceRecorder();
  const navigation = useLessonNavigation({
    task: 'listen',
    hasProgress:
      session.repeats.some((count) => count > 0) ||
      session.played.some(Boolean) ||
      recorder.state === 'recording',
    nativeLanguage,
    targetLanguage,
  });
  const [step, setStep] = useState<1 | 2>(1);
  const [hasFailed, setHasFailed] = useState(false);
  const [isRecorderBroken, setIsRecorderBroken] = useState(false);
  const isMoving = useRef(false);
  const word = words.find(
    (candidate) => candidate.id === session.wordIds[session.phraseIndex],
  );
  const speed = speeds[speedIndex] ?? 1;
  const phrase = useSpokenPhrase({
    text: word?.sentence ?? '',
    targetLanguage,
    speed,
    onPlayedToEnd: useCallback(() => setSession(recordListenPlayed), []),
  });

  const finish = useSectionFinish({
    task: 'listen',
    result:
      isListenFinished(
        session,
        !recorder.isPermissionDenied && !isRecorderBroken,
      ) &&
      recorder.state !== 'recording' &&
      !recorder.isBusy
        ? listenResult(session)
        : null,
  });

  if (!word) return null;

  async function toggleRecording() {
    const recordedPhraseIndex = session.phraseIndex;
    phrase.stop();
    setHasFailed(false);
    try {
      const hasFinishedRecording = await recorder.toggle();
      if (hasFinishedRecording) {
        setSession((current) =>
          recordListenRepeat(current, recordedPhraseIndex),
        );
      }
    } catch {
      await recorder.reset();
      setHasFailed(true);
      setIsRecorderBroken(true);
    }
  }

  async function selectStep(nextStep: 1 | 2) {
    if (nextStep === step) return;
    phrase.stop();
    recorder.stopPlayback();
    if (recorder.state === 'recording') await toggleRecording();
    setStep(nextStep);
  }

  async function moveBack() {
    if (isMoving.current) return;
    isMoving.current = true;
    setHasFailed(false);
    try {
      phrase.stop();
      await recorder.reset();
      phrase.reset();
      setSession(previousListenPhrase);
    } catch {
      setHasFailed(true);
    } finally {
      isMoving.current = false;
    }
  }

  async function jumpToPhrase(phraseNumber: number) {
    if (isMoving.current || phraseNumber - 1 === session.phraseIndex) return;
    isMoving.current = true;
    setHasFailed(false);
    try {
      phrase.stop();
      await recorder.reset();
      phrase.reset();
      setSession((current) => goToListenPhrase(current, phraseNumber - 1));
    } catch {
      setHasFailed(true);
    } finally {
      isMoving.current = false;
    }
  }

  async function moveOn() {
    if (isMoving.current) return;
    isMoving.current = true;
    setHasFailed(false);
    try {
      phrase.stop();
      await recorder.reset();
      phrase.reset();
      setSession(nextListenPhrase);
    } catch {
      setHasFailed(true);
    } finally {
      isMoving.current = false;
    }
  }

  return (
    <ListenScreen
      continueButton={<SectionContinue {...finish} />}
      lessonNumber={lesson.number}
      xp={lesson.xpEarned}
      word={word}
      highlightedWord={word.lemma}
      nativeLanguage={nativeLanguage}
      step={step}
      onStepSelect={selectStep}
      playback={{
        bars: waveformBars(word.sentence),
        playedSeconds: phrase.playedSeconds,
        durationSeconds: phrase.durationSeconds,
        speed,
        isPlaying: phrase.isPlaying,
      }}
      recordState={recorder.state}
      notice={
        recorder.isPermissionDenied
          ? t('listen.microphoneDenied')
          : hasFailed
            ? t('lesson.somethingFailed')
            : undefined
      }
      phrase={{
        current: session.phraseIndex + 1,
        total: session.wordIds.length,
      }}
      repeat={{
        current: Math.min(
          (session.repeats[session.phraseIndex] ?? 0) + 1,
          maxListenRepeats,
        ),
        total: maxListenRepeats,
      }}
      taskNames={navigation.stepNames}
      doneSteps={navigation.doneSteps}
      onTaskSelect={navigation.goToStep}
      onBack={navigation.goBack}
      onClose={() => router.replace('/')}
      onTogglePlay={phrase.toggle}
      onSpeedPress={() => {
        phrase.stop();
        setSpeedIndex((speedIndex + 1) % speeds.length);
      }}
      onRecord={toggleRecording}
      onPlayRecording={() => {
        phrase.stop();
        recorder.playRecording();
      }}
      isFirstPhrase={isFirstListenPhrase(session)}
      onPhraseSelect={jumpToPhrase}
      onPrevious={moveBack}
      isLastPhrase={isLastListenPhrase(session)}
      onNext={moveOn}
    />
  );
}

export default function ListenRoute() {
  useStartAppStore();
  const router = useRouter();
  const status = useAppStore((state) => state.status);
  const profile = useAppStore((state) => state.profile);
  const words = useAppStore((state) => state.words);
  const lessons = useAppStore((state) => state.lessons);
  const lesson = lessons.find((candidate) => candidate.completedAt === null);
  const hasNoLesson = status === 'ready' && !lesson;

  useEffect(() => {
    if (hasNoLesson) router.replace('/');
  }, [hasNoLesson, router]);

  if (!profile || !lesson) return null;

  return (
    <ListenTask
      key={lesson.id}
      lesson={lesson}
      words={words}
      nativeLanguage={profile.languages.nativeLanguage}
      targetLanguage={profile.languages.targetLanguage}
    />
  );
}
