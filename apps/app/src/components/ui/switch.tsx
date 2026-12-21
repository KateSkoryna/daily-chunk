import * as SwitchPrimitive from '@rn-primitives/switch';
import { rem } from 'nativewind';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';

import { drawerDurationMs } from '../../lib/drawer-motion';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { cn } from '../../lib/utils';
import { PressableFocus } from '../PressableFocus/PressableFocus';

type SwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
};

const knobTravelInRem = 2;
const trackBorderWidth = 2;

function Switch({
  checked,
  onCheckedChange,
  label,
  disabled = false,
  className,
}: SwitchProps) {
  const isMotionReduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(checked ? 1 : 0));
  const slide = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, knobTravelInRem * rem.get() - 2 * trackBorderWidth],
  });

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: checked ? 1 : 0,
      duration: isMotionReduced ? 0 : drawerDurationMs,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [checked, isMotionReduced, progress]);

  return (
    <SwitchPrimitive.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      // the native primitive would otherwise read an English "on" / "off"
      aria-valuetext={Platform.OS === 'web' ? undefined : ''}
      asChild
    >
      <PressableFocus
        accessibilityLabel={label}
        className={cn(
          'items-center justify-center',
          disabled && 'opacity-50',
          className,
        )}
      >
        <View
          className={cn(
            'h-9 w-16 flex-row items-center border-2 bg-card px-1',
            checked ? 'border-muted-foreground' : 'border-input',
          )}
        >
          <Animated.View style={{ transform: [{ translateX: slide }] }}>
            <View className="size-6 bg-input">
              <Animated.View style={{ opacity: progress }}>
                <View className="size-6 bg-muted-foreground" />
              </Animated.View>
            </View>
          </Animated.View>
        </View>
      </PressableFocus>
    </SwitchPrimitive.Root>
  );
}

export { Switch };
export type { SwitchProps };
