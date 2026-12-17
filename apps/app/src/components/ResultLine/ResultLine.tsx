import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Icon } from '../Icon/Icon';
import { Text } from '../ui/text';

type ResultLineStatus = 'correct' | 'wrong';

type ResultLineProps = {
  status: ResultLineStatus;
  iconLabel: string;
  children: ReactNode;
};

const statusClasses = {
  correct: 'text-success',
  wrong: 'text-highlight',
} satisfies Record<ResultLineStatus, string>;

function ResultLine({ status, iconLabel, children }: ResultLineProps) {
  return (
    <View
      role="status"
      accessibilityLiveRegion="polite"
      className="flex-row items-center gap-2"
    >
      <Icon
        name={status === 'correct' ? 'check' : 'cross'}
        label={iconLabel}
        className={statusClasses[status]}
      />
      <Text
        variant="label"
        className={cn('flex-1 uppercase', statusClasses[status])}
      >
        {children}
      </Text>
    </View>
  );
}

export { ResultLine };
export type { ResultLineProps, ResultLineStatus };
