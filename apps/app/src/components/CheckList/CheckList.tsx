import * as CheckboxPrimitive from '@rn-primitives/checkbox';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Icon } from '../Icon/Icon';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Text } from '../ui/text';

type CheckListProps = {
  accessibilityLabel: string;
  children: ReactNode;
};

type CheckListRowProps = {
  label: string;
  isChecked: boolean;
  onCheckedChange: (isChecked: boolean) => void;
  isDisabled?: boolean;
};

function CheckList({ accessibilityLabel, children }: CheckListProps) {
  return (
    <View role="group" accessibilityLabel={accessibilityLabel}>
      {children}
    </View>
  );
}

function CheckListSub({ accessibilityLabel, children }: CheckListProps) {
  return (
    <View role="group" accessibilityLabel={accessibilityLabel} className="pl-8">
      {children}
    </View>
  );
}

function CheckListRow({
  label,
  isChecked,
  onCheckedChange,
  isDisabled = false,
}: CheckListRowProps) {
  return (
    <CheckboxPrimitive.Root
      checked={isChecked}
      onCheckedChange={onCheckedChange}
      disabled={isDisabled}
      asChild
    >
      <PressableFocus
        accessibilityLabel={label}
        className="min-h-touch flex-row items-center gap-2 px-2"
      >
        <View
          className={cn(
            'h-8 w-8 items-center justify-center border-2',
            isDisabled
              ? 'border-border'
              : isChecked
                ? 'border-primary'
                : 'border-input',
          )}
        >
          {isChecked ? (
            <Icon name="check" decorative className="text-primary" />
          ) : null}
        </View>
        <Text
          variant="ui"
          className={cn(
            'shrink',
            isDisabled
              ? 'text-muted-foreground'
              : isChecked
                ? 'text-primary'
                : 'text-foreground',
          )}
        >
          {label}
        </Text>
      </PressableFocus>
    </CheckboxPrimitive.Root>
  );
}

CheckList.Row = CheckListRow;
CheckList.Sub = CheckListSub;

export { CheckList };
export type { CheckListProps, CheckListRowProps };
