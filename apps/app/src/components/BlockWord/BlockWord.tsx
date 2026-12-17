import { memo, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';

import { rewardDurations, slamMilliseconds } from '../../lib/reward-durations';
import { cn } from '../../lib/utils';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Text } from '../ui/text';
import { blockWords, type BlockWordName } from './block-letters';

const useNativeDriver = Platform.OS !== 'web';
const hoverDistance = 30;
const jumpHeight = 18;
const landingHop = 3;
const fallGap = 50;
const squashShare = 0.82;
const gravity = Easing.bezier(0.5, 0, 1, 1);
const leaveGap = 6;
const leaveDistance = 260;

type BlockWordProps = {
  word?: BlockWordName;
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
> & {
  order: number;
  count: number;
  row: number;
  step: number;
  size: number;
};

function tween(
  value: Animated.Value,
  toValue: number,
  duration: number,
  easing = Easing.inOut(Easing.sin),
) {
  return Animated.timing(value, {
    toValue,
    duration,
    easing,
    useNativeDriver,
  });
}

const Block = memo(function Block({
  order,
  count,
  row,
  step,
  size,
  isLanded,
  isLeaving,
  isMotionReduced,
}: BlockProps) {
  const isLast = order === count - 1;
  const isHovering = isLast && !isLanded;
  const [offset] = useState(() => new Animated.Value(isLanded ? 0 : 1));
  const [hop] = useState(() => new Animated.Value(0));
  const [stretch] = useState(() => new Animated.Value(1));
  const [lastOpacity] = useState(() => new Animated.Value(isLanded ? 1 : 0));
  const [away] = useState(() => new Animated.Value(0));
  const fallSize = isLast ? 0 : size;
  const style = useMemo(
    () => ({
      opacity: Animated.multiply(
        isLast
          ? lastOpacity
          : offset.interpolate({
              inputRange: [0, 0.99, 1],
              outputRange: [1, 1, 0],
              extrapolate: 'clamp',
            }),
        away.interpolate({
          inputRange: [0, 0.6, 1],
          outputRange: [1, 1, 0],
        }),
      ),
      transform: [
        {
          translateY: Animated.add(
            Animated.add(
              hop,
              away.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -leaveDistance],
              }),
            ),
            offset.interpolate({
              inputRange: [0, 1],
              outputRange: [0, isLast ? -hoverDistance : -(row + 2) * fallSize],
            }),
          ),
        },
        { scaleY: stretch },
      ],
    }),
    [away, fallSize, hop, isLast, lastOpacity, offset, row, stretch],
  );

  useEffect(() => {
    if (isMotionReduced) {
      offset.setValue(0);
      lastOpacity.setValue(1);
      away.setValue(isLeaving ? 1 : 0);
      hop.setValue(0);
      stretch.setValue(1);
      return;
    }
    if (isLeaving) {
      const leave = Animated.sequence([
        Animated.delay(order * leaveGap),
        tween(away, 1, rewardDurations.fall, Easing.in(Easing.quad)),
      ]);
      leave.start();
      return () => leave.stop();
    }
    if (isLast || fallSize === 0) return;
    const fall = rewardDurations.fall * squashShare;
    const drop = Animated.sequence([
      Animated.delay(step * fallGap),
      Animated.parallel([
        tween(offset, 0, fall, gravity),
        tween(stretch, 0.8, fall, gravity),
      ]),
      tween(stretch, 1, rewardDurations.fall - fall, Easing.out(Easing.quad)),
    ]);
    drop.start();
    return () => drop.stop();
  }, [
    away,
    fallSize,
    hop,
    isLast,
    isLeaving,
    isMotionReduced,
    lastOpacity,
    offset,
    order,
    step,
    stretch,
  ]);

  useEffect(() => {
    if (!isHovering || isMotionReduced) return;
    const appear = tween(lastOpacity, 1, rewardDurations.fast);
    const jumps = Animated.loop(
      Animated.sequence([
        tween(stretch, 0.8, 75),
        Animated.parallel([
          tween(stretch, 1.1, 100, Easing.out(Easing.quad)),
          tween(hop, -jumpHeight, 115, Easing.out(Easing.quad)),
        ]),
        Animated.parallel([
          tween(stretch, 1, 110),
          tween(hop, 0, 110, Easing.in(Easing.quad)),
        ]),
        tween(stretch, 0.9, 45),
        tween(stretch, 1, 70),
        Animated.delay(40),
      ]),
    );
    appear.start();
    jumps.start();
    return () => {
      appear.stop();
      jumps.stop();
    };
  }, [hop, isHovering, isMotionReduced, lastOpacity, stretch]);

  useEffect(() => {
    if (!isLanded || isLeaving || isMotionReduced) return;
    const jump = isLast
      ? Animated.sequence([
          Animated.parallel([
            tween(lastOpacity, 1, 80),
            tween(hop, -jumpHeight * 1.4, 130, Easing.out(Easing.quad)),
            tween(stretch, 1.15, 130),
          ]),
          Animated.parallel([
            tween(offset, 0, slamMilliseconds - 130, Easing.in(Easing.quad)),
            tween(hop, 0, slamMilliseconds - 130, Easing.in(Easing.quad)),
          ]),
          tween(stretch, 0.7, 70),
          Animated.spring(stretch, {
            toValue: 1,
            friction: 4,
            useNativeDriver,
          }),
        ])
      : Animated.sequence([
          Animated.delay(slamMilliseconds),
          tween(hop, -landingHop, 160, Easing.out(Easing.quad)),
          tween(hop, 0, 220, Easing.in(Easing.quad)),
        ]);
    jump.start();
    return () => jump.stop();
  }, [
    hop,
    isLanded,
    isLast,
    isLeaving,
    isMotionReduced,
    lastOpacity,
    offset,
    order,
    stretch,
  ]);

  return (
    <Animated.View
      testID="block"
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        ...style,
      }}
    >
      <View className="absolute inset-0 translate-x-glitch translate-y-glitch bg-highlight" />
      <View className={cn('flex-1', isHovering ? 'bg-ring' : 'bg-primary')} />
    </Animated.View>
  );
});

function BlockWord({
  word = 'done',
  isLanded,
  isLeaving,
  isMotionReduced,
  isDisabled,
  label,
  hint,
  onPress,
}: BlockWordProps) {
  const [blockSize, setBlockSize] = useState(0);
  const { rows, count, order, step } = blockWords[word];

  return (
    <PressableFocus
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={isDisabled}
      tabIndex={isDisabled ? -1 : 0}
      onPress={onPress}
      className="w-full max-w-content gap-6 self-center pt-12"
    >
      <View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        className={cn(
          'w-full gap-0.5 self-center',
          word === 'bravo' ? 'max-w-content' : 'max-w-button-max',
        )}
      >
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} className="flex-row gap-0.5">
            {row.map((isBlock, column) => (
              <View
                key={column}
                className="aspect-square flex-1"
                onLayout={
                  rowIndex === 0 && column === 0
                    ? (event) => {
                        const { height } = event.nativeEvent.layout;
                        setBlockSize((measured) => measured || height);
                      }
                    : undefined
                }
              >
                {isBlock ? (
                  <Block
                    order={order(rowIndex, column)}
                    count={count}
                    row={rowIndex}
                    step={step(rowIndex, column)}
                    size={blockSize}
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
