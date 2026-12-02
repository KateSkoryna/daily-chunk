import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Icon } from '../Icon/Icon';
import { Text, TextClassContext } from '../ui/text';

type TutorQuoteVariant = 'start' | 'pass' | 'fail';

const boxClasses = {
  start: 'border-primary',
  pass: 'border-success',
  fail: 'border-destructive',
} satisfies Record<TutorQuoteVariant, string>;

const tabClasses = {
  start: 'bg-primary',
  pass: 'bg-success',
  fail: 'bg-destructive',
} satisfies Record<TutorQuoteVariant, string>;

type TutorQuoteSize = 'default' | 'compact';

const sizeClasses = {
  default: { box: 'px-3.5 pb-3.5 pt-6', line: 'leading-[1.625rem]' },
  compact: { box: 'px-3 pb-2 pt-4', line: 'leading-[1.375rem]' },
} satisfies Record<TutorQuoteSize, { box: string; line: string }>;

const lineVariants = {
  default: 'label',
  compact: 'label-sm',
} as const satisfies Record<TutorQuoteSize, 'label' | 'label-sm'>;

type TutorQuoteProps = {
  variant?: TutorQuoteVariant;
  size?: TutorQuoteSize;
  tabLabel: string;
  children: ReactNode;
  className?: string;
};

function TutorQuote({
  variant = 'start',
  size = 'default',
  tabLabel,
  children,
  className,
}: TutorQuoteProps) {
  return (
    <View
      className={cn(
        'border-2',
        sizeClasses[size].box,
        boxClasses[variant],
        className,
      )}
    >
      <TextClassContext.Provider value="text-primary-foreground">
        <View
          className={cn(
            'absolute -top-[0.8125rem] left-3 flex-row items-center gap-1 px-2',
            tabClasses[variant],
          )}
        >
          {variant === 'pass' && (
            <Icon name="check" decorative className="-my-0.5" />
          )}
          {variant === 'fail' && (
            <Icon name="cross" decorative className="-my-0.5" />
          )}
          <Text variant="label-sm">{tabLabel}</Text>
        </View>
      </TextClassContext.Provider>
      <Text
        variant={lineVariants[size]}
        className={cn('normal-case text-foreground', sizeClasses[size].line)}
      >
        {children}
      </Text>
    </View>
  );
}

export { TutorQuote };
export type { TutorQuoteProps, TutorQuoteSize, TutorQuoteVariant };
