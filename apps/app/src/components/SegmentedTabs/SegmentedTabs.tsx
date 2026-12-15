import * as TabsPrimitive from '@rn-primitives/tabs';
import type { ReactNode } from 'react';

import { cn } from '../../lib/utils';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Text } from '../ui/text';

type SegmentedTabsProps = {
  value: string;
  onValueChange: (value: string) => void;
  label: string;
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
  children,
  className,
}: SegmentedTabsProps) {
  return (
    <TabsPrimitive.Root value={value} onValueChange={onValueChange}>
      <TabsPrimitive.List
        accessibilityLabel={label}
        className={cn('flex-row border-2 border-border', className)}
      >
        {children}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}

function SegmentedTab({ value, children }: SegmentedTabProps) {
  const { value: selectedValue } = TabsPrimitive.useRootContext();
  const isSelected = value === selectedValue;

  return (
    <TabsPrimitive.Trigger value={value} asChild>
      <PressableFocus
        aria-controls={undefined}
        className={cn(
          'flex-auto items-center justify-center',
          isSelected && 'bg-popover',
        )}
      >
        <Text
          variant="ui"
          className={cn(
            'px-1 py-2 text-center uppercase',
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
export type { SegmentedTabProps, SegmentedTabsProps };
