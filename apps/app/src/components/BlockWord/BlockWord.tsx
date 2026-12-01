import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';

import { rewardDurations } from '../../lib/reward-durations';
import { cn } from '../../lib/utils';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Text } from '../ui/text';
import { blockCount, blockOrder, blockRows } from './block-letters';

const useNativeDriver = Platform.OS !== 'web';
const fallDistance = 260;
const hoverDistance = 70;
const fallGap = 16;
const leaveGap = 6;

type BlockWordProps = {
  isLanded: boolean;
  isLeaving: boolean;
  isMotionReduced: boolean;
  isDisabled: boolean;
  label: string;
  hint: string;
  onPress: () => void;
};

type BlockProps = Pick<
  BlockWordProps,
  'isLanded' | 'isLeaving' | 'isMotionReduced'
> & { order: number };

function Block({ order, isLanded, isLeaving, isMotionReduced }: BlockProps) {
  const isLast = order === blockCount - 1;
  const [offset] = useState(() => new Animated.Value(isLanded ? 0 : 1));
  const [hop] = useState(() => new Animated.Value(0));
  const isHovering = isLast && !isLanded;

  useEffect(() => {
    if (isMotionReduced) {
      offset.setValue(isLeaving ? 1 : 0);
      return;
    }
    const target = isLeaving ? 1 : 0;
    if (isHovering) return;
    const move = Animated.timing(offset, {
      toValue: target,
      duration:
        isLast && !isLeaving ? rewardDurations.fast : rewardDurations.fall,
      delay: isLeaving ? order * leaveGap : isLast ? 0 : order * fallGap,
      easing: Easing.in(Easing.ease),
      useNativeDriver,
    });
    move.start();
    return () => move.stop();
  }, [isHovering, isLast, isLeaving, isMotionReduced, offset, order]);

  useEffect(() => {
    if (!isLanded || isLeaving || isMotionReduced) return;
    const jump = Animated.sequence([
      Animated.timing(hop, {
        toValue: -4 - ((order * 7) % 10),
        duration: 120,
        delay: isLast ? rewardDurations.fast : 0,
        useNativeDriver,
      }),
      Animated.timing(hop, { toValue: 0, duration: 120, useNativeDriver }),
    ]);
    jump.start();
    return () => jump.stop();
  }, [hop, isLanded, isLast, isLeaving, isMotionReduced, order]);

  const distance = isLast && !isLeaving ? hoverDistance : fallDistance;

  return (
    <Animated.View
      testID="block"
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        opacity: isLast && !isLeaving ? 1 : Animated.subtract(1, offset),
        transform: [
          {
            translateY: Animated.add(
              hop,
              offset.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -distance],
              }),
            ),
          },
        ],
      }}
    >
      <View className="absolute inset-0 translate-x-glitch translate-y-glitch bg-highlight" />
      <View className={cn('flex-1', isHovering ? 'bg-ring' : 'bg-primary')} />
    </Animated.View>
  );
}

function BlockWord({
  isLanded,
  isLeaving,
  isMotionReduced,
  isDisabled,
  label,
  hint,
  onPress,
}: BlockWordProps) {
  return (
    <PressableFocus
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={isDisabled}
      tabIndex={isDisabled ? -1 : 0}
      onPress={onPress}
      className="w-full max-w-content gap-6 self-center pt-20"
    >
      <View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        className="w-full max-w-button-max gap-0.5 self-center"
      >
        {blockRows.map((row, rowIndex) => (
          <View key={rowIndex} className="flex-row gap-0.5">
            {row.map((isBlock, column) => (
              <View key={column} className="aspect-square flex-1">
                {isBlock ? (
                  <Block
                    order={blockOrder(rowIndex, column)}
                    isLanded={isLanded}
                    isLeaving={isLeaving}
                    isMotionReduced={isMotionReduced}
                  />
                ) : null}
              </View>
            ))}
          </View>
        ))}
      </View>
      <Text
        variant="label"
        aria-hidden
        className={cn('text-center text-ring', isLanded && 'opacity-0')}
      >
        {hint}
      </Text>
    </PressableFocus>
  );
}

export { BlockWord };
export type { BlockWordProps };
