import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Text } from '../ui/text';

type BarChartBar = {
  label: string;
  value: number;
  isCurrent: boolean;
};

type BarChartProps = {
  bars: BarChartBar[];
  accessibilityLabel: string;
};

const tallestBarShare = 70;

function BarChart({ bars, accessibilityLabel }: BarChartProps) {
  const gapClass = bars.length > 7 ? 'gap-1' : 'gap-2';
  const tallestValue = Math.max(1, ...bars.map((bar) => bar.value));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      className="flex-1"
    >
      <View className={cn('min-h-32 flex-1 flex-row items-end', gapClass)}>
        {bars.map((bar, index) => (
          <View key={index} className="h-full flex-1 items-center justify-end">
            <Text variant="caption">
              {bar.value > 0 ? String(bar.value) : ''}
            </Text>
            <View
              className={cn(
                'min-h-1 w-full',
                bar.value === 0
                  ? 'bg-secondary'
                  : bar.isCurrent
                    ? 'bg-primary'
                    : 'bg-chart-2',
              )}
              style={{
                height: `${Math.round((bar.value / tallestValue) * tallestBarShare)}%`,
              }}
            />
          </View>
        ))}
      </View>
      <View className={cn('flex-row', gapClass)}>
        {bars.map((bar, index) => (
          <Text key={index} variant="caption" className="flex-1 text-center">
            {bar.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

export { BarChart };
export type { BarChartBar, BarChartProps };
