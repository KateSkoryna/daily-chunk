const firstMinute = 6 * 60;
const lastMinute = 22 * 60;
const stepInMinutes = 30;

const twoDigits = (value: number) => String(value).padStart(2, '0');

export const digestTimes = Array.from(
  { length: (lastMinute - firstMinute) / stepInMinutes + 1 },
  (_, index) => {
    const minutes = firstMinute + index * stepInMinutes;
    return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
  },
);
