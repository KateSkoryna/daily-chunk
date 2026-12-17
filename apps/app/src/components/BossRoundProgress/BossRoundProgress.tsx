import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { LessonStepper } from '../LessonStepper/LessonStepper';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { RingingBell } from '../RingingBell/RingingBell';
import { Text } from '../ui/text';

type BossRoundProgressProps = {
  lessonsDone: number;
  lessonsTotal: number;
  onOpen?: () => void;
  onStart?: () => void;
};

function BossRoundProgress({
  lessonsDone,
  lessonsTotal,
  onOpen,
  onStart,
}: BossRoundProgressProps) {
  const { t } = useTranslation();
  const lessonsLeft = lessonsTotal - lessonsDone;
  const stepper = (
    <LessonStepper
      variant="progress"
      total={lessonsTotal}
      current={lessonsDone}
      label={
        lessonsLeft === 0
          ? t('home.bossRoundReady')
          : t('home.bossRound', { count: lessonsLeft })
      }
      xpLabel={`${lessonsDone}/${lessonsTotal}`}
    />
  );

  return (
    <View className="gap-2">
      {onOpen ? (
        <PressableFocus accessibilityRole="button" onPress={onOpen}>
          {stepper}
        </PressableFocus>
      ) : (
        stepper
      )}
      {lessonsLeft === 0 && onStart ? (
        <PressableFocus
          accessibilityRole="link"
          onPress={onStart}
          className="min-h-touch flex-row items-center gap-2 self-end border-2 border-ring px-3"
        >
          <RingingBell />
          <Text variant="caption" className="uppercase text-ring">
            {t('boss.start')}
          </Text>
        </PressableFocus>
      ) : null}
    </View>
  );
}

export { BossRoundProgress };
export type { BossRoundProgressProps };
