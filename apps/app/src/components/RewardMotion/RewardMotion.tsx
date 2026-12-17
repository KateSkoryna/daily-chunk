import { useTranslation } from '@daily-chunk/i18n';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';

import { rewardDurations } from '../../lib/reward-durations';
import { useCountUp } from '../../lib/use-count-up';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { Text } from '../ui/text';

const useNativeDriver = Platform.OS !== 'web';
const leaveDuration = 300;
const fallDistance = 120;

function FallIn({
  delay,
  isMotionReduced,
  children,
}: {
  delay: number;
  isMotionReduced: boolean;
  children: ReactNode;
}) {
  const [offset] = useState(() => new Animated.Value(1));
  const [style] = useState(() => ({
    opacity: Animated.subtract(1, offset),
    transform: [
      {
        translateY: offset.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -fallDistance],
        }),
      },
    ],
  }));

  useEffect(() => {
    if (isMotionReduced) {
      offset.setValue(0);
      return;
    }
    const fall = Animated.timing(offset, {
      toValue: 0,
      duration: rewardDurations.fall,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver,
    });
    fall.start();
    return () => fall.stop();
  }, [delay, isMotionReduced, offset]);

  return <Animated.View style={style}>{children}</Animated.View>;
}

function Fade({
  isShown,
  startsShown,
  children,
}: {
  isShown: boolean;
  startsShown: boolean;
  children: ReactNode;
}) {
  const isMotionReduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(startsShown ? 1 : 0));

  useEffect(() => {
    const fade = Animated.timing(opacity, {
      toValue: isShown ? 1 : 0,
      duration: isMotionReduced ? 0 : leaveDuration,
      useNativeDriver,
    });
    fade.start();
    return () => fade.stop();
  }, [isMotionReduced, isShown, opacity]);

  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}

function FadeIn({ children }: { children: ReactNode }) {
  return (
    <Fade isShown startsShown={false}>
      {children}
    </Fade>
  );
}

function Reward({
  title,
  xp,
  isMotionReduced,
  countDelay,
}: {
  title: string;
  xp: number;
  isMotionReduced: boolean;
  countDelay: number;
}) {
  const { t } = useTranslation();
  const shownXp = useCountUp(xp, isMotionReduced, countDelay);
  return (
    <View className="items-center gap-1">
      <Text
        variant="display-btn"
        accessibilityRole="header"
        className="text-center text-foreground"
      >
        {title}
      </Text>
      <Text variant="display-xl" className="text-primary">
        {t('lesson.xpEarned', { count: shownXp })}
      </Text>
    </View>
  );
}

export { Fade, FadeIn, FallIn, Reward };
