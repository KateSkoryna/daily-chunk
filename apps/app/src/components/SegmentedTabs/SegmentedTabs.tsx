import * as TabsPrimitive from '@rn-primitives/tabs';
import { createContext, useContext, type ReactNode } from 'react';

import { cn } from '../../lib/utils';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Text } from '../ui/text';

type SegmentedTabsSize = 'default' | 'small';

const SizeContext = createContext<SegmentedTabsSize>('default');

type SegmentedTabsProps = {
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  size?: SegmentedTabsSize;
  children: ReactNode;
  className?: string;
};

type SegmentedTabProps = {
  value: string;
  children: ReactNode;
};

function SegmentedTabs({
  value,
  onValueChange,
  label,
  size = 'default',
  children,
  className,
}: SegmentedTabsProps) {
  return (
    <SizeContext.Provider value={size}>
      <TabsPrimitive.Root value={value} onValueChange={onValueChange}>
        <TabsPrimitive.List
          accessibilityLabel={label}
          className={cn('flex-row border-2 border-border', className)}
        >
          {children}
        </TabsPrimitive.List>
      </TabsPrimitive.Root>
    </SizeContext.Provider>
  );
}

function SegmentedTab({ value, children }: SegmentedTabProps) {
  const { value: selectedValue } = TabsPrimitive.useRootContext();
  const isSelected = value === selectedValue;
  const isSmall = useContext(SizeContext) === 'small';

  return (
    <TabsPrimitive.Trigger value={value} asChild>
      <PressableFocus
        aria-controls={undefined}
        hitSlop={isSmall ? 8 : undefined}
        className={cn(
          'items-center justify-center',
          'flex-auto',
          isSmall && 'min-h-0 min-w-0',
          isSelected && 'bg-popover',
        )}
      >
        <Text
          variant={isSmall ? 'caption' : 'ui'}
          className={cn(
            'text-center uppercase',
            isSmall ? 'px-1 py-1' : 'px-1 py-2',
            isSelected ? 'text-primary' : 'text-muted-foreground',
          )}
        >
          {children}
        </Text>
      </PressableFocus>
    </TabsPrimitive.Trigger>
  );
}

SegmentedTabs.Tab = SegmentedTab;

export { SegmentedTabs };
export type { SegmentedTabProps, SegmentedTabsProps, SegmentedTabsSize };
