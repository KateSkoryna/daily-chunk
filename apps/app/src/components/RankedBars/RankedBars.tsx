import { View } from 'react-native';

import { Text } from '../ui/text';

type RankedBarsRow = {
  label: string;
  value: number;
};

type RankedBarsProps = {
  rows: RankedBarsRow[];
  accessibilityLabel: string;
};

function RankedBars({ rows, accessibilityLabel }: RankedBarsProps) {
  const largestValue = Math.max(1, ...rows.map((row) => row.value));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      className="gap-1"
    >
      {rows.map((row, index) => (
        <View key={index}>
          <View className="flex-row items-center justify-between gap-2">
            <Text
              variant="caption"
              className="min-w-0 shrink"
              numberOfLines={1}
            >
              {row.label}
            </Text>
            <Text variant="caption">{String(row.value)}</Text>
          </View>
          <View className="h-1 bg-secondary">
            <View
              className="h-full bg-chart-2"
              style={{
                width: `${Math.round((row.value / largestValue) * 100)}%`,
              }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

export { RankedBars };
export type { RankedBarsProps, RankedBarsRow };
