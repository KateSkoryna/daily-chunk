import { useEffect, useRef, useState } from 'react';

import { useReducedMotion } from '../../lib/use-reduced-motion';
import { restFrame, starFrame } from './star-motion';

const frameMilliseconds = 32;

type StarMotionInput = { filled: number; total: number; isGliding: boolean };

export function useStarMotion({ filled, total, isGliding }: StarMotionInput) {
  const isMotionReduced = useReducedMotion();
  const [frame, setFrame] = useState(() => restFrame(filled, total));
  const pour = useRef({ from: filled, filled, startedAt: 0 });
  const glideStartedAt = useRef<number | null>(null);

  useEffect(() => {
    if (pour.current.filled === filled) return;
    pour.current = {
      from: pour.current.filled,
      filled,
      startedAt: performance.now(),
    };
  }, [filled]);

  useEffect(() => {
    glideStartedAt.current = isGliding ? performance.now() : null;
  }, [isGliding]);

  useEffect(() => {
    if (isMotionReduced) return;
    let request = 0;
    let drawnAt = 0;
    const tick = () => {
      const clock = performance.now();
      if (clock - drawnAt >= frameMilliseconds - 2) {
        drawnAt = clock;
        const { from, filled: target, startedAt } = pour.current;
        setFrame(
          starFrame({
            from,
            filled: target,
            total,
            elapsed: clock - startedAt,
            clock,
            glideElapsed:
              glideStartedAt.current === null
                ? null
                : clock - glideStartedAt.current,
          }),
        );
      }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [isMotionReduced, total]);

  return isMotionReduced ? restFrame(filled, total) : frame;
}
