import { useRef, type ReactNode } from 'react';

import { DropdownButton } from '../DropdownButton/DropdownButton';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverTriggerRef,
} from '../ui/popover';

type SettingDropdownProps = {
  value: string;
  accessibilityLabel: string;
  menuLabel: string;
  children: (closeMenu: () => void) => ReactNode;
};

type MenuContentProps = {
  render: (closeMenu: () => void) => ReactNode;
  onClose: () => void;
};

function MenuContent({ render, onClose }: MenuContentProps) {
  return render(onClose);
}

function SettingDropdown({
  value,
  accessibilityLabel,
  menuLabel,
  children,
}: SettingDropdownProps) {
  const trigger = useRef<PopoverTriggerRef>(null);

  return (
    <Popover>
      <PopoverTrigger ref={trigger} asChild>
        <DropdownButton
          className="w-40"
          value={value}
          accessibilityLabel={accessibilityLabel}
        />
      </PopoverTrigger>
      <PopoverContent accessibilityLabel={menuLabel}>
        <MenuContent
          render={children}
          onClose={() => trigger.current?.close()}
        />
      </PopoverContent>
    </Popover>
  );
}

export { SettingDropdown };
export type { SettingDropdownProps };
