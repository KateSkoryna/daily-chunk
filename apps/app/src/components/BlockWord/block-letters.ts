const letters = [
  ['###.', '#..#', '#..#', '#..#', '###.'],
  ['.##.', '#..#', '#..#', '#..#', '.##.'],
  ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
  ['####', '#...', '###.', '#...', '####'],
];

export const blockRows = [0, 1, 2, 3, 4].map((row) =>
  [...letters.map((letter) => letter[row]).join('.')].map(
    (mark) => mark === '#',
  ),
);

const letterOfColumn = letters.flatMap((letter, index) => [
  ...Array.from({ length: letter[0]!.length }, () => index),
  index,
]);

const fallOrder = blockRows
  .flatMap((row, y) =>
    row.flatMap((isBlock, x) =>
      isBlock ? [{ key: `${y},${x}`, x, y, letter: letterOfColumn[x]! }] : [],
    ),
  )
  .sort(
    (first, second) =>
      first.letter - second.letter || second.y - first.y || first.x - second.x,
  );

const fallKeys = fallOrder.map(({ key }) => key);

export const blockCount = fallKeys.length;

export function blockOrder(row: number, column: number): number {
  return fallKeys.indexOf(`${row},${column}`);
}

export function blockFallStep(row: number, column: number): number {
  const block = fallOrder[blockOrder(row, column)]!;
  return fallOrder
    .slice(0, blockOrder(row, column))
    .filter(({ letter }) => letter === block.letter).length;
}
