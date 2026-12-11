import { View } from 'react-native';

import { cn } from '../../lib/utils';

const pipCount = 5;

type ProgressPipsProps = {
  value: number;
  label: string;
  className?: string;
};

function ProgressPips({ value, label, className }: ProgressPipsProps) {
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={label}
      className={cn('flex-row gap-1', className)}
    >
      {Array.from({ length: pipCount }, (_, index) => (
        <View
          key={index}
          className={cn(
            'h-4 w-2 rounded-segment',
            index < value ? 'bg-success' : 'bg-popover',
          )}
        />
      ))}
    </View>
  );
}

export { ProgressPips };
export type { ProgressPipsProps };
