import { bossHearts, formatNumberRuns } from '@daily-chunk/core';
import { useAppLanguage, useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { Icon } from '../Icon/Icon';
import { Lives } from '../Lives/Lives';
import { Button } from '../ui/button';
import { Text } from '../ui/text';

type BossRoundRowProps = {
  number: number;
  passed: boolean;
  finishedAt: string;
  xp: number;
  mistakes?: number;
  lessonNumbers?: number[];
  onStart: () => void;
};

function BossRoundRow({
  number,
  passed,
  finishedAt,
  xp,
  mistakes,
  lessonNumbers = [],
  onStart,
}: BossRoundRowProps) {
  const { t } = useTranslation();
  const { appLanguage } = useAppLanguage();
  const day = new Intl.DateTimeFormat(appLanguage, {
    day: 'numeric',
    month: 'long',
  }).format(new Date(finishedAt));
  const livesLeft =
    mistakes === undefined ? undefined : Math.max(0, bossHearts - mistakes);

  return (
    <View className="flex-row flex-wrap items-center justify-between gap-x-4 gap-y-2 border-2 border-border bg-card p-3">
      <View className="flex-row items-center gap-3">
        <View className="min-w-8 items-center">
          <Icon
            name={passed ? 'check' : 'cross'}
            label={t(passed ? 'boss.resultPassed' : 'boss.resultFailed')}
            className={passed ? 'text-success' : 'text-destructive'}
          />
        </View>
        <View className="gap-1">
          <Text variant="label-sm">{t('boss.roundNumber', { number })}</Text>
          <View className="flex-row flex-wrap gap-x-2">
            <Text variant="caption" className="text-muted-foreground">
              {day}
            </Text>
            {lessonNumbers.length > 0 && (
              <Text variant="caption" className="text-muted-foreground">
                {t('boss.lessonsOfRound', {
                  count: lessonNumbers.length,
                  numbers: formatNumberRuns(lessonNumbers),
                })}
              </Text>
            )}
          </View>
        </View>
      </View>
      <View className="flex-row items-center gap-4">
        <Text variant="display-btn" className="text-primary">
          {t('lesson.xpEarned', { count: xp })}
        </Text>
        {livesLeft === undefined ? null : (
          <Lives
            total={bossHearts}
            left={livesLeft}
            label={t('boss.lives', { left: livesLeft, total: bossHearts })}
          />
        )}
        <Button size="compact" variant="secondary" onPress={onStart}>
          <Icon name="retry" decorative className="text-ring" />
          <Text>{t('boss.retake')}</Text>
        </Button>
      </View>
    </View>
  );
}

export { BossRoundRow };
export type { BossRoundRowProps };
