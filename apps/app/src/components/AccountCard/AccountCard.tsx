import { View } from 'react-native';

import { HardShadow } from '../../theme/HardShadow/HardShadow';
import { Text } from '../ui/text';

type AccountCardProps = {
  initial: string;
  name: string;
  detail: string;
  status: string;
};

function AccountCard({ initial, name, detail, status }: AccountCardProps) {
  return (
    <View className="flex-row items-center gap-4 border-2 border-border bg-card p-4">
      <HardShadow aria-hidden>
        <View className="size-16 items-center justify-center bg-success">
          <Text variant="display-num" className="text-success-foreground">
            {initial}
          </Text>
        </View>
      </HardShadow>
      <View className="flex-1 gap-1">
        <Text variant="label" className="text-foreground">
          {name}
        </Text>
        <Text variant="body-sm" className="text-muted-foreground">
          {detail}
        </Text>
        <Text variant="label-sm" className="text-primary">
          {status}
        </Text>
      </View>
    </View>
  );
}

export { AccountCard };
export type { AccountCardProps };
