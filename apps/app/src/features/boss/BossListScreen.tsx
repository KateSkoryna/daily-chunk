import {
  bossRoundBlocks,
  bossRoundNumbers,
  bossRoundProgress,
  lessonNumbers,
  lessonsAwaitingBossRound,
  lessonsPerBossRound,
  roundLessonNumbers,
  type BossRound,
  type Lesson,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { BossRoundPending } from '../../components/BossRoundPending/BossRoundPending';
import { BossRoundProgress } from '../../components/BossRoundProgress/BossRoundProgress';
import { BossRoundRow } from '../../components/BossRoundRow/BossRoundRow';
import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { Text } from '../../components/ui/text';

type BossListScreenProps = {
  rounds: BossRound[];
  lessons: Lesson[];
  onStart: (firstLessonId: string) => void;
  onRepeat: (roundId: string) => void;
};

function BossListScreen({
  rounds,
  lessons,
  onStart,
  onRepeat,
}: BossListScreenProps) {
  const { t } = useTranslation();
  const newestFirst = [...rounds].sort((first, second) =>
    second.finishedAt.localeCompare(first.finishedAt),
  );

  const roundNumbers = bossRoundNumbers(rounds);
  const playedRoundCount = new Set(roundNumbers.values()).size;
  const readyBlocks = bossRoundBlocks(lessons, rounds);
  const newestReadyFirst = readyBlocks
    .map((block, index) => ({ block, number: playedRoundCount + index + 1 }))
    .reverse();
  const waiting = lessonsAwaitingBossRound(lessons, rounds);
  const inProgressLessons = waiting.slice(
    readyBlocks.length * lessonsPerBossRound,
  );
  const { lessonsTotal } = bossRoundProgress(lessons, rounds);

  return (
    <Screen className="gap-3">
      <GlitchTitle variant="display-l">{t('boss.title')}</GlitchTitle>
      <BossRoundProgress
        lessonsDone={inProgressLessons.length}
        lessonsTotal={lessonsTotal}
      />
      <View className="gap-2">
        <SectionLabel>{t('lessons.notFinished')}</SectionLabel>
        {newestReadyFirst.map(({ block, number }) => (
          <BossRoundPending
            key={block[0]?.id}
            number={number}
            lessonNumbers={lessonNumbers(block)}
            onStart={() => onStart(block[0]?.id ?? '')}
          />
        ))}
      </View>
      <View className="gap-2">
        <SectionLabel>{t('lessons.finished')}</SectionLabel>
        {newestFirst.length === 0 && (
          <Text variant="body" className="text-muted-foreground">
            {t('boss.noPast')}
          </Text>
        )}
        {newestFirst.map((round) => (
          <BossRoundRow
            key={round.id}
            number={roundNumbers.get(round.id) ?? 1}
            passed={round.passed}
            finishedAt={round.finishedAt}
            xp={round.xpEarned}
            mistakes={round.mistakes}
            lessonNumbers={roundLessonNumbers(lessons, round)}
            onStart={() => onRepeat(round.id)}
          />
        ))}
      </View>
    </Screen>
  );
}

export { BossListScreen };
export type { BossListScreenProps };
