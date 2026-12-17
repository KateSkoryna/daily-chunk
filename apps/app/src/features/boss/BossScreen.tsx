import { useTranslation } from '@daily-chunk/i18n';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { LessonStepper } from '../../components/LessonStepper/LessonStepper';
import { Lives } from '../../components/Lives/Lives';
import { ResultLine } from '../../components/ResultLine/ResultLine';
import { Screen } from '../../components/Screen/Screen';
import { TopBar } from '../../components/TopBar/TopBar';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';

const parts = {
  1: { letter: 'A', nameKey: 'boss.parts.type' },
  2: { letter: 'B', nameKey: 'boss.parts.pick' },
  3: { letter: 'C', nameKey: 'boss.parts.build' },
} as const;

type BossScreenProps = {
  partNumber: 1 | 2 | 3;
  partDone: number;
  partTotal: number;
  livesTotal: number;
  livesLeft: number;
  xp: number;
  result?: { wasCorrect: boolean; rightAnswer: string };
  isLastItem: boolean;
  canCheck: boolean;
  onCheck?: () => void;
  onNext: () => void;
  onQuit: () => void;
  children: ReactNode;
};

function BossScreen({
  partNumber,
  partDone,
  partTotal,
  livesTotal,
  livesLeft,
  xp,
  result,
  isLastItem,
  canCheck,
  onCheck,
  onNext,
  onQuit,
  children,
}: BossScreenProps) {
  const { t } = useTranslation();

  return (
    <Screen className="gap-4">
      <View className="flex-row items-center justify-between">
        <TopBar.Action icon="cross" label={t('lesson.quit')} onPress={onQuit} />
        <Lives
          total={livesTotal}
          left={livesLeft}
          label={t('boss.lives', { left: livesLeft, total: livesTotal })}
        />
      </View>
      <GlitchTitle variant="display-l">{t('boss.title')}</GlitchTitle>
      <LessonStepper
        total={3}
        current={partNumber}
        label={t('boss.partLabel', {
          letter: parts[partNumber].letter,
          name: t(parts[partNumber].nameKey),
          done: partDone,
          total: partTotal,
        })}
        xpLabel={t('boss.xp', { count: xp })}
      />
      {children}
      {result ? (
        <ResultLine
          status={result.wasCorrect ? 'correct' : 'wrong'}
          iconLabel={t(result.wasCorrect ? 'answer.correct' : 'answer.wrong')}
        >
          {result.wasCorrect
            ? t('boss.right')
            : t('boss.wrong', { answer: result.rightAnswer })}
        </ResultLine>
      ) : null}
      <View className="mt-auto">
        {result ? (
          <Button onPress={onNext}>
            <Text>{t(isLastItem ? 'boss.seeResult' : 'boss.next')}</Text>
          </Button>
        ) : onCheck ? (
          <Button disabled={!canCheck} onPress={onCheck}>
            <Text>{t('boss.check')}</Text>
          </Button>
        ) : null}
      </View>
    </Screen>
  );
}

export { BossScreen };
export type { BossScreenProps };
