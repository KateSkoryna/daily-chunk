import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

import {
  levelOf,
  restFrame,
  starFrame,
} from '../src/components/SheriffStar/star-motion';
import { rewardDurations } from '../src/lib/reward-durations';

const require = createRequire(import.meta.url);
const { theme } = require('../tailwind.config.js');

const input = { total: 7, clock: 0, glideElapsed: null };

describe('star motion', () => {
  it('rises in equal steps between empty and full', () => {
    const steps = [1, 2, 3, 4, 5, 6].map((filled) => levelOf(filled, 7));

    for (const [index, level] of steps.slice(1).entries()) {
      expect(steps[index]! - level).toBeCloseTo(26);
    }
  });

  it('starts at the old level and ends at the new one', () => {
    const start = starFrame({ ...input, from: 2, filled: 3, elapsed: 0 });
    const end = starFrame({ ...input, from: 2, filled: 3, elapsed: 5000 });

    expect(start.level).toBeCloseTo(levelOf(2, 7));
    expect(end.level).toBeCloseTo(levelOf(3, 7));
  });

  it('waits for the last block, then rises from the old level', () => {
    const frame = (elapsed: number) =>
      starFrame({ ...input, from: 2, filled: 3, elapsed });

    expect(frame(300).level).toBeCloseTo(levelOf(2, 7));
    expect(frame(900).level).toBeLessThan(levelOf(2, 7));
    expect(frame(900).level).toBeGreaterThan(levelOf(3, 7) - 8);
  });

  it('gives only a full star a shadow', () => {
    expect(restFrame(6, 7).shadowLevel).toBeGreaterThan(200);
    expect(restFrame(7, 7).shadowLevel).toBeLessThan(0);
  });
});

describe('reward durations', () => {
  it('match the Tailwind tokens', () => {
    const tokens = theme.extend.transitionDuration;

    for (const [name, milliseconds] of Object.entries(rewardDurations)) {
      expect(tokens[name]).toBe(`${milliseconds}ms`);
    }
  });
});
