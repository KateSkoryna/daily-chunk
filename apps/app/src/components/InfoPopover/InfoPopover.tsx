import type { ReactNode } from 'react';

import { Icon } from '../Icon/Icon';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Text, TextClassContext } from '../ui/text';

type InfoPopoverProps = {
  label: string;
  children: ReactNode;
};

function InfoPopover({ label, children }: InfoPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <PressableFocus
          accessibilityRole="button"
          accessibilityLabel={label}
          className="-m-3 min-h-0 min-w-0 items-center justify-center p-3"
        >
          <TextClassContext.Provider value="text-ring">
            <Icon name="help" decorative />
          </TextClassContext.Provider>
        </PressableFocus>
      </PopoverTrigger>
      <PopoverContent accessibilityLabel={label}>
        <Text variant="body-sm">{children}</Text>
      </PopoverContent>
    </Popover>
  );
}

export { InfoPopover };
export type { InfoPopoverProps };
