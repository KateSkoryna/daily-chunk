export function formatShortDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  return `${day}.${month}.${year}`;
}

export function formatShortDateRange(first: Date, last: Date): string {
  const isSameMonth =
    first.getMonth() === last.getMonth() &&
    first.getFullYear() === last.getFullYear();
  const firstText = isSameMonth
    ? String(first.getDate()).padStart(2, '0')
    : formatShortDate(first);
  return `${firstText}–${formatShortDate(last)}`;
}
