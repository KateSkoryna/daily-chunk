import {
  areAllFlashcardsSeen,
  createFlashcardSession,
  goToFlashcard,
  flashcardResult,
  isFirstFlashcard,
  isLastFlashcard,
  nextFlashcard,
  previousFlashcard,
  type Lesson,
  type Word,
} from '@daily-chunk/core';
import type { NativeLanguage, TargetLanguage } from '@daily-chunk/languages';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { SectionContinue } from '../../src/components/SectionContinue/SectionContinue';
import { FlashcardsScreen } from '../../src/features/lesson/FlashcardsScreen';
import { displayedWord } from '../../src/lib/displayed-word';
import { useLessonNavigation } from '../../src/lib/use-lesson-navigation';
import { useSectionFinish } from '../../src/lib/use-section-finish';
import { useListening } from '../../src/lib/use-listening';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

type FlashcardsTaskProps = {
  lesson: Lesson;
  words: Word[];
  nativeLanguage: NativeLanguage;
  targetLanguage: TargetLanguage;
};

function FlashcardsTask({
  lesson,
  words,
  nativeLanguage,
  targetLanguage,
}: FlashcardsTaskProps) {
  const router = useRouter();
  const [session, setSession] = useState(() =>
    createFlashcardSession(lesson.wordIds),
  );
  const [isFlipped, setIsFlipped] = useState(false);
  const [isTipOpen, setIsTipOpen] = useState(false);
  const listening = useListening(targetLanguage);
  const navigation = useLessonNavigation({
    task: 'flashcards',
    hasProgress: session.seen.filter(Boolean).length > 1,
    nativeLanguage,
    targetLanguage,
  });

  const finish = useSectionFinish({
    task: 'flashcards',
    result: areAllFlashcardsSeen(session) ? flashcardResult(session) : null,
  });

  const word = words.find(
    (candidate) => candidate.id === session.wordIds[session.index],
  );

  if (!word) return null;

  function showCard(nextSession: typeof session) {
    listening.stop();
    setSession(nextSession);
    setIsFlipped(false);
    setIsTipOpen(false);
  }

  return (
    <FlashcardsScreen
      continueButton={<SectionContinue {...finish} />}
      lessonNumber={lesson.number}
      xp={lesson.xpEarned}
      word={word}
      cardNumber={session.index + 1}
      cardTotal={session.wordIds.length}
      isFirstCard={isFirstFlashcard(session)}
      isFlipped={isFlipped}
      isTipOpen={isTipOpen}
      nativeLanguage={nativeLanguage}
      onFlip={() => {
        listening.stop();
        setIsFlipped(!isFlipped);
        setIsTipOpen(false);
      }}
      onTipToggle={() => setIsTipOpen(!isTipOpen)}
      isListening={listening.isListening}
      onListen={() =>
        listening.toggle(isFlipped ? word.sentence : displayedWord(word))
      }
      onCardSelect={(card) => showCard(goToFlashcard(session, card - 1))}
      onPrevious={() => showCard(previousFlashcard(session))}
      isLastCard={isLastFlashcard(session)}
      onNext={() => showCard(nextFlashcard(session))}
      taskNames={navigation.stepNames}
      doneSteps={navigation.doneSteps}
      onTaskSelect={navigation.goToStep}
      onBack={navigation.goBack}
      onClose={() => router.replace('/')}
    />
  );
}

export default function FlashcardsRoute() {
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
    <FlashcardsTask
      key={lesson.id}
      lesson={lesson}
      words={words}
      nativeLanguage={profile.languages.nativeLanguage}
      targetLanguage={profile.languages.targetLanguage}
    />
  );
}
