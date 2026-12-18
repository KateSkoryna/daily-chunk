const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export function romanNumeral(rank: number): string {
  return numerals[rank - 1] ?? String(rank);
}
