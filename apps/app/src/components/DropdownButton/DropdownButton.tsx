import { View } from 'react-native';

import { Icon } from '../Icon/Icon';
import {
  PressableFocus,
  type PressableFocusProps,
} from '../PressableFocus/PressableFocus';
import { Text } from '../ui/text';

type DropdownButtonProps = Omit<
  PressableFocusProps,
  'accessibilityRole' | 'children'
> & {
  value: string;
  accessibilityLabel: string;
};

function DropdownButton({ value, className, ...props }: DropdownButtonProps) {
  return (
    <PressableFocus accessibilityRole="button" className={className} {...props}>
      <View className="h-touch flex-row items-center justify-between gap-2 border-2 border-input bg-card px-3">
        <Text
          variant="ui"
          className="min-w-0 flex-1 text-foreground"
          numberOfLines={1}
        >
          {value}
        </Text>
        <Icon name="chevronDown" decorative className="text-muted-foreground" />
      </View>
    </PressableFocus>
  );
}

export { DropdownButton };
export type { DropdownButtonProps };
