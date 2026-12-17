import { formatNumberRuns } from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { Icon } from '../Icon/Icon';
import { Button } from '../ui/button';
import { Text } from '../ui/text';

type BossRoundPendingProps = {
  number: number;
  lessonNumbers: number[];
  onStart: () => void;
};

function BossRoundPending({
  number,
  lessonNumbers,
  onStart,
}: BossRoundPendingProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-row flex-wrap items-center justify-between gap-x-4 gap-y-2 border-2 border-border bg-card p-3">
      <View className="flex-row items-center gap-3">
        <View className="min-w-8 items-center">
          <Icon name="lock" decorative className="text-muted-foreground" />
        </View>
        <View className="gap-1">
          <Text variant="label-sm">{t('boss.roundNumber', { number })}</Text>
          <Text variant="caption" className="text-muted-foreground">
            {t('boss.lessonsOfRound', {
              count: lessonNumbers.length,
              numbers: formatNumberRuns(lessonNumbers),
            })}
          </Text>
        </View>
      </View>
      <Button size="compact" variant="secondary" onPress={onStart}>
        <Icon name="bell" decorative className="text-ring" />
        <Text>{t('boss.startButton')}</Text>
      </Button>
    </View>
  );
}

export { BossRoundPending };
export type { BossRoundPendingProps };
