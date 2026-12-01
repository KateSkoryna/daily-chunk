import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Text } from '../ui/text';

type BonusRowProps = {
  label: string;
  value: string;
  tone?: 'default' | 'streak';
};

function BonusRow({ label, value, tone = 'default' }: BonusRowProps) {
  const isStreak = tone === 'streak';

  return (
    <View
      className={cn(
        'flex-row items-center justify-between gap-4 border-2 bg-card px-4 py-3',
        isStreak ? 'border-ring' : 'border-border',
      )}
    >
      <Text variant="label" className="shrink text-foreground">
        {label}
      </Text>
      <Text
        variant="display-btn"
        className={isStreak ? 'text-ring' : 'text-primary'}
      >
        {value}
      </Text>
    </View>
  );
}

export { BonusRow };
export type { BonusRowProps };
