import { describe, expect, it } from 'vitest';

import {
  blockCount,
  blockFallStep,
  blockOrder,
  blockRows,
} from '../src/components/BlockWord/block-letters';

const letterStarts = [0, 5, 10, 16];
const letterOf = (column: number) =>
  letterStarts.filter((start) => column >= start).length;

const blocks = blockRows.flatMap((row, y) =>
  row.flatMap((isBlock, x) => (isBlock ? [{ x, y }] : [])),
);

describe('the fall of the DONE blocks', () => {
  it('starts every letter at the same time, with its bottom row', () => {
    const firsts = blocks.filter(({ x, y }) => blockFallStep(y, x) === 0);

    expect(firsts).toEqual([
      { x: 0, y: 4 },
      { x: 6, y: 4 },
      { x: 10, y: 4 },
      { x: 16, y: 4 },
    ]);
  });

  it('builds each letter from the bottom up', () => {
    for (const { x, y } of blocks) {
      for (const other of blocks) {
        const isSameLetter = letterOf(other.x) === letterOf(x) && other.y < y;
        if (isSameLetter) {
          expect(blockFallStep(other.y, other.x)).toBeGreaterThan(
            blockFallStep(y, x),
          );
        }
      }
    }
  });

  it('keeps the top right block of E as the last one', () => {
    expect(blockOrder(0, 19)).toBe(blockCount - 1);
  });
});
