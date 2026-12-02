import { daysBetween } from '@daily-chunk/core';

export function localDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function daysSince(timestamp: string, now: Date): number {
  return daysBetween(localDate(new Date(timestamp)), localDate(now));
}
