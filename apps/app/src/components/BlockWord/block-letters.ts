const glyphs = {
  B: ['###.', '#..#', '###.', '#..#', '###.'],
  R: ['###.', '#..#', '###.', '#.#.', '#..#'],
  A: ['.##.', '#..#', '####', '#..#', '#..#'],
  V: ['#...#', '#...#', '#...#', '.#.#.', '..#..'],
  '!': ['#', '#', '#', '.', '#'],
  O: ['.##.', '#..#', '#..#', '#..#', '.##.'],
  D: ['###.', '#..#', '#..#', '#..#', '###.'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
  E: ['####', '#...', '###.', '#...', '####'],
} as const;

export type BlockWordName = 'done' | 'bravo';

const spelling: Record<BlockWordName, (keyof typeof glyphs)[]> = {
  done: ['D', 'O', 'N', 'E'],
  bravo: ['B', 'R', 'A', 'V', 'O', '!'],
};

function buildBlockWord(name: BlockWordName) {
  const letters = spelling[name].map((letter) => glyphs[letter]);

  const rows = [0, 1, 2, 3, 4].map((row) =>
    [...letters.map((letter) => letter[row]).join('.')].map(
      (mark) => mark === '#',
    ),
  );

  const letterOfColumn = letters.flatMap((letter, index) => [
    ...Array.from({ length: letter[0].length }, () => index),
    index,
  ]);

  const fallOrder = rows
    .flatMap((row, y) =>
      row.flatMap((isBlock, x) =>
        isBlock ? [{ key: `${y},${x}`, x, y, letter: letterOfColumn[x]! }] : [],
      ),
    )
    .sort(
      (first, second) =>
        first.letter - second.letter ||
        second.y - first.y ||
        first.x - second.x,
    );

  const fallKeys = fallOrder.map(({ key }) => key);

  function order(row: number, column: number): number {
    return fallKeys.indexOf(`${row},${column}`);
  }

  function step(row: number, column: number): number {
    const block = fallOrder[order(row, column)]!;
    return fallOrder
      .slice(0, order(row, column))
      .filter(({ letter }) => letter === block.letter).length;
  }

  return { rows, count: fallKeys.length, order, step };
}

export const blockWords = {
  done: buildBlockWord('done'),
  bravo: buildBlockWord('bravo'),
};
