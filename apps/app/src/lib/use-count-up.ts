import { useEffect, useRef, useState } from 'react';

import { rewardDurations, slamMilliseconds } from './reward-durations';

export function useCountUp(target: number, isMotionReduced: boolean) {
  const [shown, setShown] = useState(target);
  const latest = useRef(target);

  useEffect(() => {
    const from = latest.current;
    if (isMotionReduced || from === target) {
      latest.current = target;
      return;
    }
    const startedAt = performance.now();
    let frame = 0;
    const tick = () => {
      const share = Math.min(
        1,
        Math.max(0, performance.now() - startedAt - slamMilliseconds) /
          rewardDurations.reward,
      );
      const eased = 1 - (1 - share) ** 3;
      latest.current = Math.round(from + (target - from) * eased);
      setShown(latest.current);
      if (share < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isMotionReduced, target]);

  return isMotionReduced ? target : shown;
}
