import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Icon } from '../Icon/Icon';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Text, TextClassContext } from '../ui/text';

type LessonCardProps = {
  number?: number;
  marker?: ReactNode;
  head: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  children?: ReactNode;
};

function LessonCard({
  number,
  marker,
  head,
  isOpen,
  onToggle,
  children,
}: LessonCardProps) {
  return (
    <View
      className={cn(
        'border-2 bg-card',
        isOpen ? 'z-10 border-input' : 'border-border',
      )}
    >
      <PressableFocus
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={onToggle}
        className="min-h-touch flex-row items-center gap-3 px-3 py-4"
      >
        {marker ?? (
          <Text variant="display-btn" className="min-w-8 text-center text-ring">
            {number}
          </Text>
        )}
        <View className="min-w-0 flex-1">{head}</View>
        <TextClassContext.Provider value="text-foreground">
          <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} decorative />
        </TextClassContext.Provider>
      </PressableFocus>
      {isOpen && (
        <View className="gap-2.5 border-t-2 border-border p-3">{children}</View>
      )}
    </View>
  );
}

type LessonCardStatTone = 'plain' | 'accuracy' | 'xp';

const statToneClasses = {
  plain: 'text-foreground',
  accuracy: 'text-ring',
  xp: 'text-primary',
} satisfies Record<LessonCardStatTone, string>;

type LessonCardStatProps = {
  label: string;
  value: string;
  tone?: LessonCardStatTone;
};

function LessonCardStat({ label, value, tone = 'plain' }: LessonCardStatProps) {
  return (
    <View className="flex-1 gap-1">
      <Text variant="caption" className="uppercase text-muted-foreground">
        {label}
      </Text>
      <Text variant="display-btn" className={statToneClasses[tone]}>
        {value}
      </Text>
    </View>
  );
}

function LessonCardStats({ children }: { children: ReactNode }) {
  return <View className="flex-row gap-2">{children}</View>;
}

LessonCard.Stats = LessonCardStats;
LessonCard.Stat = LessonCardStat;

export { LessonCard };
export type { LessonCardProps, LessonCardStatProps, LessonCardStatTone };
