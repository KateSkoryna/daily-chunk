import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { HardShadow } from '../../theme/HardShadow/HardShadow';
import { Text } from '../ui/text';

type AvatarProps = {
  initial: string;
  size?: 'default' | 'small';
};

function Avatar({ initial, size = 'default' }: AvatarProps) {
  return (
    <HardShadow aria-hidden>
      <View
        className={cn(
          'items-center justify-center bg-success',
          size === 'default' ? 'size-16' : 'size-12',
        )}
      >
        <Text
          variant={size === 'default' ? 'display-num' : 'display-btn-sm'}
          className="text-success-foreground"
        >
          {initial}
        </Text>
      </View>
    </HardShadow>
  );
}

export { Avatar };
export type { AvatarProps };
