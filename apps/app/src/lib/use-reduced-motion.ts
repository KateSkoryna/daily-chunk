import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

let lastKnown = false;

export function useReducedMotion() {
  const [isMotionReduced, setIsMotionReduced] = useState(lastKnown);

  useEffect(() => {
    let isActive = true;
    const update = (isReduced: boolean) => {
      lastKnown = isReduced;
      if (isActive) setIsMotionReduced(isReduced);
    };
    AccessibilityInfo.isReduceMotionEnabled().then(update);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      update,
    );
    return () => {
      isActive = false;
      subscription.remove();
    };
  }, []);

  return isMotionReduced;
}
