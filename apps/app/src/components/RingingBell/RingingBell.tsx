import { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';

import { useReducedMotion } from '../../lib/use-reduced-motion';
import { Icon } from '../Icon/Icon';

const useNativeDriver = Platform.OS !== 'web';
const swingDuration = 90;
const pauseDuration = 1800;

function RingingBell() {
  const isMotionReduced = useReducedMotion();
  const [swing] = useState(() => new Animated.Value(0));
  const [style] = useState(() => ({
    transform: [
      {
        rotate: swing.interpolate({
          inputRange: [-1, 1],
          outputRange: ['-0.35rad', '0.35rad'],
        }),
      },
    ],
  }));

  useEffect(() => {
    if (isMotionReduced) {
      swing.setValue(0);
      return undefined;
    }
    const swingTo = (toValue: number) =>
      Animated.timing(swing, {
        toValue,
        duration: swingDuration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver,
      });
    const ringing = Animated.loop(
      Animated.sequence([
        swingTo(1),
        swingTo(-1),
        swingTo(0.7),
        swingTo(-0.7),
        swingTo(0.4),
        swingTo(-0.4),
        swingTo(0),
        Animated.delay(pauseDuration),
      ]),
    );
    ringing.start();
    return () => ringing.stop();
  }, [isMotionReduced, swing]);

  return (
    <Animated.View style={style} testID="ringing-bell">
      <Icon name="bell" decorative className="text-ring" />
    </Animated.View>
  );
}

export { RingingBell };
