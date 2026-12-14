import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { HardShadow } from '../../theme/HardShadow/HardShadow';
import { Text, TextClassContext } from '../ui/text';

type StatTileVariant = 'primary' | 'success' | 'highlight' | 'plain';

type StatTileTone = 'primary' | 'success' | 'neutral' | 'highlight';

const tileClasses = {
  primary: 'bg-primary',
  success: 'border-2 border-success',
  highlight: 'border-2 border-highlight',
  plain: 'min-h-0 bg-card py-2',
} satisfies Record<StatTileVariant, string>;

const textClasses = {
  primary: 'text-primary-foreground',
  success: 'text-success',
  highlight: 'text-highlight',
  plain: 'text-muted-foreground',
} satisfies Record<StatTileVariant, string>;

const toneClasses = {
  primary: 'text-primary',
  success: 'text-success',
  neutral: 'text-foreground',
  highlight: 'text-highlight',
} satisfies Record<StatTileTone, string>;

type StatTileProps = {
  variant: StatTileVariant;
  value: string;
  label: string;
  tone?: StatTileTone;
  className?: string;
};

function StatTile({
  variant,
  value,
  label,
  tone = 'neutral',
  className,
}: StatTileProps) {
  const isPlain = variant === 'plain';
  const tile = (
    <TextClassContext.Provider value={textClasses[variant]}>
      <View
        className={cn(
          'min-h-24 flex-1 items-center justify-center',
          !isPlain && 'gap-1',
          tileClasses[variant],
          className,
        )}
      >
        <Text
          variant="display-num"
          className={isPlain ? toneClasses[tone] : undefined}
        >
          {value}
        </Text>
        <Text
          variant={isPlain ? 'caption' : 'label-sm'}
          className={isPlain ? 'uppercase' : undefined}
        >
          {label}
        </Text>
      </View>
    </TextClassContext.Provider>
  );

  return (
    <HardShadow isShadowHidden={variant !== 'primary'} className="flex-1">
      {tile}
    </HardShadow>
  );
}

export { StatTile };
export type { StatTileProps, StatTileTone, StatTileVariant };
