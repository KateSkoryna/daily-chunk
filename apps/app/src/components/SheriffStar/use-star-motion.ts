import { useEffect, useState } from 'react';
import { useFrameCallback, useSharedValue } from 'react-native-reanimated';

import { useReducedMotion } from '../../lib/use-reduced-motion';
import { restFrame, starFrame } from './star-motion';

type StarMotionInput = { filled: number; total: number; isGliding: boolean };

export function useStarMotion({ filled, total, isGliding }: StarMotionInput) {
  const isMotionReduced = useReducedMotion();
  const [startFilled] = useState(filled);
  const isMoving = filled !== startFilled || isGliding;
  const frame = useSharedValue(restFrame(filled, total));
  const from = useSharedValue(filled);
  const target = useSharedValue(filled);
  const startedAt = useSharedValue<number | null>(null);
  const pouredAt = useSharedValue<number | null>(null);
  const isGlidingNow = useSharedValue(false);
  const glidedAt = useSharedValue<number | null>(null);

  const loop = useFrameCallback(({ timestamp }) => {
    'worklet';
    if (startedAt.get() === null) startedAt.set(timestamp);
    const clock = timestamp - (startedAt.get() ?? timestamp);
    if (pouredAt.get() === null) pouredAt.set(clock);
    if (isGlidingNow.get() && glidedAt.get() === null) glidedAt.set(clock);
    const glideStart = glidedAt.get();
    frame.set(
      starFrame({
        from: from.get(),
        filled: target.get(),
        total,
        elapsed: clock - (pouredAt.get() ?? clock),
        clock,
        glideElapsed: glideStart === null ? null : clock - glideStart,
      }),
    );
  }, false);
  const { setActive: setLoopActive } = loop;

  useEffect(() => {
    if (target.get() === filled) return;
    from.set(target.get());
    target.set(filled);
    pouredAt.set(null);
  }, [filled, from, pouredAt, target]);

  useEffect(() => {
    isGlidingNow.set(isGliding);
    if (!isGliding) glidedAt.set(null);
  }, [glidedAt, isGliding, isGlidingNow]);

  useEffect(() => {
    const isRunning = isMoving && !isMotionReduced;
    setLoopActive(isRunning);
    if (!isRunning) frame.set(restFrame(filled, total));
    return () => setLoopActive(false);
  }, [filled, frame, isMotionReduced, isMoving, setLoopActive, total]);

  return frame;
}
