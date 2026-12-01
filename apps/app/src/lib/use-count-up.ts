import { useEffect, useRef, useState } from 'react';

import { rewardDurations } from './reward-durations';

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
        (performance.now() - startedAt) / rewardDurations.reward,
      );
      latest.current = Math.round(from + (target - from) * share);
      setShown(latest.current);
      if (share < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isMotionReduced, target]);

  return isMotionReduced ? target : shown;
}
