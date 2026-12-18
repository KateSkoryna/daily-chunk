import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { HardShadow } from '../../theme/HardShadow/HardShadow';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/icon-shapes';
import { Text } from '../ui/text';

type BadgeTone = 'chart-2' | 'chart-3' | 'chart-4';

const squareClasses = {
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
} satisfies Record<BadgeTone, string>;

type BadgeTileProps = {
  label: string;
  iconName: IconName;
  tone: BadgeTone;
  isEarned: boolean;
  progressLabel: string;
  progressPercent: number;
  accessibilityLabel: string;
};

function BadgeTile({
  label,
  iconName,
  tone,
  isEarned,
  progressLabel,
  progressPercent,
  accessibilityLabel,
}: BadgeTileProps) {
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      className="flex-1 items-center gap-2 border-2 border-border bg-card px-2 py-2"
    >
      <HardShadow isShadowHidden={!isEarned}>
        <View
          className={cn(
            'size-9 items-center justify-center',
            isEarned ? squareClasses[tone] : 'bg-border',
          )}
        >
          <Icon
            name={isEarned ? iconName : 'lock'}
            decorative
            className={isEarned ? 'text-background' : 'text-muted-foreground'}
          />
        </View>
      </HardShadow>
      <Text
        variant="label-sm"
        className={cn(
          'text-center',
          isEarned ? 'text-foreground' : 'text-muted-foreground',
        )}
      >
        {label}
      </Text>
      <View className="w-full gap-1.5">
        <View className="h-2 bg-border">
          <View
            className={cn('h-2', squareClasses[tone])}
            style={{ width: `${progressPercent}%` }}
          />
        </View>
        <Text
          variant="caption"
          className={cn(
            'min-h-9 text-center',
            isEarned ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          {progressLabel}
        </Text>
      </View>
    </View>
  );
}

export { BadgeTile };
export type { BadgeTileProps, BadgeTone };
