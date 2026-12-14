import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Icon } from '../Icon/Icon';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Text } from '../ui/text';

type Option<Value> = { value: Value; label: string };

type OptionRowProps = {
  label: string;
  isPicked: boolean;
  onPress: () => void;
};

function OptionRow({ label, isPicked, onPress }: OptionRowProps) {
  return (
    <PressableFocus
      accessibilityRole="radio"
      aria-checked={isPicked}
      className="min-h-touch flex-row items-center gap-2 px-2"
      onPress={onPress}
    >
      <View className="w-6">
        {isPicked ? (
          <Icon name="check" decorative className="text-primary" />
        ) : null}
      </View>
      <Text
        variant="ui"
        className={cn(isPicked ? 'text-primary' : 'text-foreground')}
      >
        {label}
      </Text>
    </PressableFocus>
  );
}

type OptionListProps<Value> = {
  options: readonly Option<Value>[];
  value: Value;
  onSelect: (value: Value) => void;
  accessibilityLabel: string;
};

function OptionList<Value extends string | null>({
  options,
  value,
  onSelect,
  accessibilityLabel,
}: OptionListProps<Value>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
    >
      {options.map((option) => (
        <OptionRow
          key={option.label}
          label={option.label}
          isPicked={option.value === value}
          onPress={() => onSelect(option.value)}
        />
      ))}
    </View>
  );
}

export { OptionList };
export type { OptionListProps };
