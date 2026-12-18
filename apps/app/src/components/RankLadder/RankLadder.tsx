import { rankFor } from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Icon } from '../Icon/Icon';
import { Text, TextClassContext } from '../ui/text';

type RankLadderItem = { startsAt: number; name: string };

type RankLadderProps = {
  ranks: RankLadderItem[];
  lessonCount: number;
};

function RankLadder({ ranks, lessonCount }: RankLadderProps) {
  const { t } = useTranslation();
  const currentRank = rankFor(lessonCount).rank;

  return (
    <View
      accessibilityRole="list"
      accessibilityLabel={t('score.ladderLabel')}
      className="border-2 border-border"
    >
      {ranks
        .map((rank, index) => ({ rank, number: index + 1 }))
        .reverse()
        .map(({ rank, number }, position) => {
          const isCurrent = number === currentRank;
          const isEarned = number < currentRank;
          return (
            <TextClassContext.Provider
              key={rank.startsAt}
              value={
                isCurrent
                  ? 'text-primary-foreground'
                  : isEarned
                    ? 'text-foreground'
                    : 'text-muted-foreground'
              }
            >
              <View
                accessibilityRole="listitem"
                className={cn(
                  'min-h-7 flex-row items-center gap-2 px-2.5',
                  position > 0 && 'border-t-2 border-popover',
                  isCurrent && 'bg-primary',
                )}
              >
                <Text variant="label-xs" className="w-9">
                  {rank.startsAt}
                </Text>
                <Text variant="ui" className="flex-1" numberOfLines={1}>
                  {rank.name}
                </Text>
                {isCurrent ? (
                  <Text variant="caption">{t('score.youTag')}</Text>
                ) : isEarned ? (
                  <Icon
                    name="check"
                    label={t('score.earnedTag')}
                    className="text-ring"
                  />
                ) : (
                  <Text variant="caption">
                    {t('score.toGo', { number: rank.startsAt - lessonCount })}
                  </Text>
                )}
              </View>
            </TextClassContext.Provider>
          );
        })}
    </View>
  );
}

export { RankLadder };
export type { RankLadderItem, RankLadderProps };
