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

const fallOrder = blockRows
  .flatMap((row, y) =>
    row.flatMap((isBlock, x) => (isBlock ? [{ key: `${y},${x}`, x, y }] : [])),
  )
  .sort((first, second) => second.y - first.y || first.x - second.x)
  .map(({ key }) => key);

export const blockCount = fallOrder.length;

export function blockOrder(row: number, column: number): number {
  return fallOrder.indexOf(`${row},${column}`);
}
