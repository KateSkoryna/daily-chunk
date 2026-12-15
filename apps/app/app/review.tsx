import {
  answerReview,
  answerTiles,
  createReviewSession,
  currentReviewWord,
  daysUntilNextReview,
  dueWords,
  expectedAnswerWord,
  isReviewFinished,
  matchesTypedAnswer,
  reviewIntervalDays,
  reviewTaskFor,
  type ReviewSession,
  type Word,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import {
  getTargetLanguagePack,
  type NativeLanguage,
} from '@daily-chunk/languages';
import { Redirect, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { LeaveDialog } from '../src/features/navigation/LeaveDialog';
import { ReviewDoneScreen } from '../src/features/review/ReviewDoneScreen';
import { ReviewGapFillTask } from '../src/features/review/ReviewGapFillTask';
import {
  ReviewTaskScreen,
  type ReviewResult,
} from '../src/features/review/ReviewTaskScreen';
import { ReviewWordOrderTask } from '../src/features/review/ReviewWordOrderTask';
import { useAskBeforeLeaving } from '../src/lib/use-ask-before-leaving';
import { useAppStore, useStartAppStore } from '../src/state/use-app-store';

type ReviewCardProps = {
  word: Word;
  nativeLanguage: NativeLanguage;
  lessonNumber?: number;
  cardNumber: number;
  cardTotal: number;
  result?: ReviewResult;
  onResult: (wasCorrect: boolean) => void;
  onNext: () => void;
  onQuit: () => void;
};

function ReviewCard({
  word,
  nativeLanguage,
  lessonNumber,
  cardNumber,
  cardTotal,
  result,
  onResult,
  onNext,
  onQuit,
}: ReviewCardProps) {
  const { t } = useTranslation();
  const now = useMemo(() => new Date(), []);
  const task = useMemo(() => reviewTaskFor(word), [word]);
  const [typed, setTyped] = useState('');
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [wrongTileId, setWrongTileId] = useState<string>();
  const [hasMistake, setHasMistake] = useState(false);

  const tiles = useMemo(
    () =>
      task.kind === 'word-order'
        ? answerTiles(task.sentence, `${word.id}:${word.reviewStage}`)
        : [],
    [task, word],
  );
  const placed = placedIds.flatMap(
    (id) => tiles.find((tile) => tile.id === id) ?? [],
  );
  const pool = tiles.filter((tile) => !placedIds.includes(tile.id));

  function checkTypedWord() {
    if (task.kind !== 'gap-fill' || result || typed.trim() === '') return;
    const { typingAlternatives } = getTargetLanguagePack(word.targetLanguage);
    onResult(matchesTypedAnswer(typed, task.answer, typingAlternatives));
  }

  function pressTile(id: string) {
    if (task.kind !== 'word-order' || result) return;
    const tile = pool.find((candidate) => candidate.id === id);
    if (!tile) return;
    if (tile.text !== expectedAnswerWord(task.sentence, placedIds.length)) {
      setHasMistake(true);
      setWrongTileId(id);
      return;
    }
    setWrongTileId(undefined);
    setPlacedIds([...placedIds, id]);
    if (pool.length === 1) onResult(!hasMistake);
  }

  return (
    <ReviewTaskScreen
      cardNumber={cardNumber}
      cardTotal={cardTotal}
      intervalDays={reviewIntervalDays(word)}
      lessonNumber={lessonNumber}
      prompt={t(
        task.kind === 'gap-fill' ? 'review.gapPrompt' : 'review.orderPrompt',
      )}
      result={result}
      nextReviewDays={
        result
          ? daysUntilNextReview(word, result === 'correct', now)
          : undefined
      }
      isLastCard={cardNumber === cardTotal}
      onNext={onNext}
      onQuit={onQuit}
    >
      {task.kind === 'gap-fill' ? (
        <ReviewGapFillTask
          before={task.before}
          after={task.after}
          answer={task.answer}
          translation={word.sentenceTranslations[nativeLanguage] ?? ''}
          typed={typed}
          result={result}
          onTypedChange={setTyped}
          onCheck={checkTypedWord}
        />
      ) : (
        <ReviewWordOrderTask
          translation={word.sentenceTranslations[nativeLanguage] ?? ''}
          placed={placed}
          pool={pool}
          wrongTileId={wrongTileId}
          onTilePress={pressTile}
        />
      )}
    </ReviewTaskScreen>
  );
}

export default function ReviewRoute() {
  useStartAppStore();
  const router = useRouter();
  const profile = useAppStore((state) => state.profile);
  const words = useAppStore((state) => state.words);
  const lessons = useAppStore((state) => state.lessons);
  const saveAnswer = useAppStore((state) => state.answerReview);
  const [session, setSession] = useState<ReviewSession>();
  const [result, setResult] = useState<ReviewResult>();
  const isInProgress =
    session !== undefined &&
    session.words.length > 0 &&
    !isReviewFinished(session);
  const { isAsking, leave, stay } = useAskBeforeLeaving(isInProgress);

  if (!profile) return null;

  const { nativeLanguage } = profile.languages;
  const activeSession =
    session ?? createReviewSession(dueWords(words, new Date()));
  if (!session) setSession(activeSession);

  function quit() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }
  const goHome = () => router.replace('/');

  const word = currentReviewWord(activeSession);
  const cardTotal = activeSession.words.length;

  if (cardTotal === 0) {
    return <Redirect href="/" />;
  }

  if (isReviewFinished(activeSession) || !word) {
    return (
      <ReviewDoneScreen
        results={activeSession.words.map((reviewed, index) => ({
          word: reviewed,
          wasCorrect: activeSession.answers[index] === true,
        }))}
        nativeLanguage={nativeLanguage}
        onHome={goHome}
      />
    );
  }

  const cardNumber = activeSession.answers.length + 1;

  return (
    <>
      <ReviewCard
        key={word.id}
        word={word}
        nativeLanguage={nativeLanguage}
        lessonNumber={
          lessons.find((lesson) => lesson.wordIds.includes(word.id))?.number
        }
        cardNumber={cardNumber}
        cardTotal={cardTotal}
        result={result}
        onResult={(wasCorrect) => {
          setResult(wasCorrect ? 'correct' : 'wrong');
          saveAnswer(word.id, wasCorrect).catch(() => undefined);
        }}
        onNext={() => {
          if (!result) return;
          setSession(answerReview(activeSession, result === 'correct'));
          setResult(undefined);
        }}
        onQuit={quit}
      />
      <LeaveDialog
        scope="review"
        isOpen={isAsking}
        onLeave={leave}
        onClose={stay}
      />
    </>
  );
}
