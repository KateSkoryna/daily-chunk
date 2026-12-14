import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Scanlines } from '../../theme/Scanlines/Scanlines';

function ScreenHeader({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="overflow-hidden bg-background"
      style={{ paddingTop: insets.top }}
    >
      <Scanlines />
      <View className="px-gutter py-2 tablet:px-gutter-tablet desktop:px-gutter-desktop">
        {children}
      </View>
    </View>
  );
}

export { ScreenHeader };
