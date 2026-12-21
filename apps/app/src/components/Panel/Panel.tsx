import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { SectionLabel } from '../SectionLabel/SectionLabel';

type PanelProps = {
  title: string;
  trailing?: ReactNode;
  children: ReactNode;
  className?: string;
};

function Panel({ title, trailing, children, className }: PanelProps) {
  return (
    <View
      className={cn('gap-2 border-2 border-border bg-card p-3.5', className)}
    >
      <View className="flex-row items-center justify-between gap-2">
        <SectionLabel>{title}</SectionLabel>
        {trailing}
      </View>
      {children}
    </View>
  );
}

export { Panel };
export type { PanelProps };
