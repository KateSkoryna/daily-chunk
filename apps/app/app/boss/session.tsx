import {
  bossHearts,
  bossHeartsLeft,
  bossResult,
  isBossFinished,
  isBossRoundReady,
  type BossItem,
  type BossResult,
  type BossSession,
} from '@daily-chunk/core';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { BossBuildTask } from '../../src/features/boss/BossBuildTask';
import { BossLoadFailedScreen } from '../../src/features/boss/BossLoadFailedScreen';
import { BossPickTask } from '../../src/features/boss/BossPickTask';
import { BossResultScreen } from '../../src/features/boss/BossResultScreen';
import { BossScreen } from '../../src/features/boss/BossScreen';
import { BossTypeTask } from '../../src/features/boss/BossTypeTask';
import { LeaveDialog } from '../../src/features/navigation/LeaveDialog';
import { useAskBeforeLeaving } from '../../src/lib/use-ask-before-leaving';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

const partNumbers = { type: 1, pick: 2, build: 3 } as const;

type BossItemViewProps = {
  item: BossItem;
  session: BossSession;
  itemIndex: number;
  onAnswer: (given: string, itemIndex: number) => void;
  onNext: () => void;
  onQuit: () => void;
};

function BossItemView({
  item,
  session,
  itemIndex,
  onAnswer,
  onNext,
  onQuit,
}: BossItemViewProps) {
  const [typed, setTyped] = useState('');
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const answer = session.answers[itemIndex];
  const partItems = session.items.filter(
    (candidate) => candidate.part === item.part,
  );
  const partDone = session.answers.filter(
    (_answer, index) => session.items[index]?.part === item.part,
  ).length;
  const tiles = item.part === 'build' ? item.tiles : [];
  const placedTiles = placedIds.flatMap(
    (id) => tiles.find((tile) => tile.id === id) ?? [],
  );
  const poolTiles = tiles.filter((tile) => !placedIds.includes(tile.id));

  function check() {
    if (answer) return;
    if (item.part === 'type' && typed.trim() !== '') {
      onAnswer(typed, itemIndex);
    }
    if (item.part === 'build' && placedTiles.length > 0) {
      onAnswer(placedTiles.map((tile) => tile.text).join(' '), itemIndex);
    }
  }

  return (
    <BossScreen
      partNumber={partNumbers[item.part]}
      partDone={partDone}
      partTotal={partItems.length}
      livesTotal={bossHearts}
      livesLeft={bossHeartsLeft(session)}
      xp={bossResult(session).xpEarned}
      result={
        answer && { wasCorrect: answer.wasCorrect, rightAnswer: item.answer }
      }
      isLastItem={isBossFinished(session)}
      canCheck={
        item.part === 'type' ? typed.trim() !== '' : placedTiles.length > 0
      }
      onCheck={item.part === 'pick' ? undefined : check}
      onNext={onNext}
      onQuit={onQuit}
    >
      {item.part === 'type' ? (
        <BossTypeTask
          translation={item.prompt}
          typed={typed}
          status={
            answer ? (answer.wasCorrect ? 'correct' : 'wrong') : undefined
          }
          onTypedChange={setTyped}
          onSubmit={check}
        />
      ) : item.part === 'pick' ? (
        <BossPickTask
          word={item.prompt}
          options={item.options}
          value={answer?.given ?? pickedOption}
          correctAnswer={answer ? item.answer : undefined}
          onSelect={(option) => {
            if (answer) return;
            setPickedOption(option);
            onAnswer(option, itemIndex);
          }}
        />
      ) : (
        <BossBuildTask
          translation={item.prompt}
          placed={placedTiles}
          pool={poolTiles}
          isLocked={answer !== undefined}
          onAdd={(id) => setPlacedIds([...placedIds, id])}
          onRemove={(id) =>
            setPlacedIds(placedIds.filter((placedId) => placedId !== id))
          }
        />
      )}
    </BossScreen>
  );
}

type BossOutcome = { result: BossResult; total: number };

export default function BossSessionRoute() {
  useStartAppStore();
  const router = useRouter();
  const { round: repeatedRoundId, block: blockLessonId } =
    useLocalSearchParams<{
      round?: string;
      block?: string;
    }>();
  const profile = useAppStore((state) => state.profile);
  const lessons = useAppStore((state) => state.lessons);
  const bossRounds = useAppStore((state) => state.bossRounds);
  const session = useAppStore((state) => state.bossSession);
  const startBossRound = useAppStore((state) => state.startBossRound);
  const answerBossItem = useAppStore((state) => state.answerBossItem);
  const finishBossRound = useAppStore((state) => state.finishBossRound);
  const leaveBossRound = useAppStore((state) => state.leaveBossRound);
  const [shownIndex, setShownIndex] = useState(0);
  const [outcome, setOutcome] = useState<BossOutcome>();
  const [isFinishing, setIsFinishing] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const { isAsking, leave, stay } = useAskBeforeLeaving(
    session !== undefined && outcome === undefined,
  );

  function retry() {
    setHasFailed(false);
    startBossRound(repeatedRoundId, blockLessonId).catch(() =>
      setHasFailed(true),
    );
  }

  useEffect(() => {
    if (!profile) return undefined;
    let isCurrent = true;
    startBossRound(repeatedRoundId, blockLessonId).catch(() => {
      if (isCurrent) setHasFailed(true);
    });
    return () => {
      isCurrent = false;
      leaveBossRound();
    };
  }, [profile, repeatedRoundId, blockLessonId, startBossRound, leaveBossRound]);

  if (!profile) return null;

  const goHome = () => router.replace('/');
  const quit = () =>
    router.canGoBack() ? router.back() : router.replace('/boss');

  if (hasFailed) {
    return <BossLoadFailedScreen onRetry={retry} onHome={goHome} />;
  }

  if (outcome) {
    return (
      <BossResultScreen
        passed={outcome.result.passed}
        correct={outcome.result.correctCount}
        total={outcome.total}
        xp={outcome.result.xpEarned}
        onRetry={() => {
          setOutcome(undefined);
          setShownIndex(0);
          retry();
        }}
        onHome={goHome}
      />
    );
  }

  if (!session) {
    return isFinishing ||
      repeatedRoundId ||
      isBossRoundReady(lessons, bossRounds) ? null : (
      <Redirect href="/boss" />
    );
  }

  const item = session.items[shownIndex];
  if (!item) return null;

  function next() {
    if (!session) return;
    if (!isBossFinished(session)) {
      setShownIndex(shownIndex + 1);
      return;
    }
    if (isFinishing) return;
    const total = session.items.length;
    setIsFinishing(true);
    finishBossRound()
      .then(({ result }) => setOutcome({ result, total }))
      .catch(() => setHasFailed(true))
      .finally(() => setIsFinishing(false));
  }

  return (
    <>
      <BossItemView
        key={`${session.items.length}-${shownIndex}`}
        item={item}
        session={session}
        itemIndex={shownIndex}
        onAnswer={answerBossItem}
        onNext={next}
        onQuit={quit}
      />
      <LeaveDialog
        scope="boss"
        isOpen={isAsking}
        onLeave={() => {
          leaveBossRound();
          leave();
        }}
        onClose={stay}
      />
    </>
  );
}
