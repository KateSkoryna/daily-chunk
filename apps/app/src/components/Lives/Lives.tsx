import { View } from 'react-native';

import { cn } from '../../lib/utils';

type LivesProps = {
  total: number;
  left: number;
  label: string;
  className?: string;
};

function Lives({ total, left, label, className }: LivesProps) {
  return (
    <View
      role="img"
      accessibilityLabel={label}
      className={cn('flex-row gap-2', className)}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          className={cn(
            'size-4',
            index < left ? 'bg-highlight' : 'border-2 border-border',
          )}
        />
      ))}
    </View>
  );
}

export { Lives };
export type { LivesProps };
