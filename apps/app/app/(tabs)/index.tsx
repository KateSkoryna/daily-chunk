import {
  bossRoundBlocks,
  bossRoundProgress,
  isDueForReview,
  lessonProgress,
  unfinishedLessons,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { LessonResume } from '../../src/components/LessonResume/LessonResume';
import { displayedWord } from '../../src/lib/displayed-word';
import { useOpenLesson } from '../../src/lib/use-open-lesson';
import { createWordFields, filledWords } from '../../src/lib/word-fields';
import { HomeScreen } from '../../src/features/words/HomeScreen';
import {
  appStore,
  useAppStore,
  useStartAppStore,
} from '../../src/state/use-app-store';

const minimumWords = 3;
const emptyTexts = Array.from({ length: minimumWords }, () => '');

export default function HomeTab() {
  useStartAppStore();
  const { t } = useTranslation();
  const router = useRouter();
  const profile = useAppStore((state) => state.profile);
  const words = useAppStore((state) => state.words);
  const lessons = useAppStore((state) => state.lessons);
  const bossRounds = useAppStore((state) => state.bossRounds);
  const addTypedWords = useAppStore((state) => state.addTypedWords);
  const [typedWords, setTypedWords] = useState(() =>
    createWordFields(emptyTexts),
  );
  const [notice, setNotice] = useState<string>();
  const [isChecking, setIsChecking] = useState(false);
  const lessonOpening = useOpenLesson();

  if (!profile) return null;

  const now = new Date();
  const [lastOpened, ...otherUnfinished] = unfinishedLessons(lessons);
  const progress = lastOpened && lessonProgress(lastOpened);

  async function checkWords() {
    if (isChecking) return;
    setIsChecking(true);
    setNotice(undefined);
    try {
      const newWordCount = await addTypedWords(
        filledWords(typedWords).join('\n'),
      );
      if (newWordCount === 0) {
        const { words: savedWords, takenWordIds } = appStore.getState();
        const takenWords = savedWords.filter((word) =>
          takenWordIds.includes(word.id),
        );
        setNotice(
          takenWords.length > 0
            ? t('home.wordsTaken', {
                words: takenWords.map(displayedWord).join(', '),
              })
            : t('home.noWordsRecognised'),
        );
        return;
      }
      router.replace('/confirm');
    } catch {
      setNotice(t('home.checkFailed'));
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <HomeScreen
      dueForReviewCount={
        words.filter((word) => isDueForReview(word, now)).length
      }
      bossRound={bossRoundProgress(lessons, bossRounds)}
      words={typedWords}
      minimumWords={minimumWords}
      maxWords={profile.wordsPerLesson}
      notice={
        notice ??
        (lessonOpening.hasFailed ? t('lessons.openFailed') : undefined)
      }
      lessonResume={
        lastOpened &&
        progress && (
          <LessonResume
            label={t('lessons.progress', {
              number: lastOpened.number,
              done: progress.done,
              total: progress.total,
            })}
            percentLabel={t('lessons.percent', { percent: progress.percent })}
            doneSections={progress.done}
            continueLabel={
              progress.done > 0
                ? t('lessons.continueLessonLink')
                : t('lessons.startLessonLink')
            }
            onContinue={() => lessonOpening.open(lastOpened.id)}
            moreLabel={
              otherUnfinished.length > 0
                ? t('lessons.moreUnfinished', {
                    count: otherUnfinished.length,
                  })
                : undefined
            }
            onOpenLessons={() => router.push('/lessons')}
          />
        )
      }
      onWordsChange={(words) => {
        setNotice(undefined);
        lessonOpening.reset();
        setTypedWords(words);
      }}
      onWordsLeftOut={(count) =>
        setNotice(
          t('home.wordsLeftOut', { count, max: profile.wordsPerLesson }),
        )
      }
      onOpenReview={() => router.push('/review/session')}
      onOpenBossRound={() => router.push('/boss')}
      onStartBossRound={() =>
        router.push(
          bossRoundBlocks(lessons, bossRounds).length > 1
            ? '/boss'
            : '/boss/session',
        )
      }
      onCheckWords={checkWords}
    />
  );
}
