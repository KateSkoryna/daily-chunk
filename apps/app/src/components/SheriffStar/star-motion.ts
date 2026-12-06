import { rewardDurations, slamMilliseconds } from '../../lib/reward-durations';

export const emptyLevel = 214;
const fullLevel = -12;
const firstLevel = 196;
const pourDelay = slamMilliseconds;
const shadowDelay = pourDelay + 550;
const shadowMilliseconds = 1200;
const sloshMilliseconds = 1400;
const swayMilliseconds = 3600;
const waveLength = 100;
const calmWave = 8;
const pouringWave = 4;

export type StarFrame = {
  level: number;
  shadowLevel: number;
  shadowX: number;
  shadowY: number;
  wave: number;
  backWave: number;
  waveHeight: number;
};

type StarMotionInput = {
  from: number;
  filled: number;
  total: number;
  elapsed: number;
  clock: number;
  glideElapsed: number | null;
};

export function levelOf(filled: number, total: number): number {
  'worklet';
  if (filled <= 0) return emptyLevel;
  if (filled >= total) return fullLevel;
  return firstLevel - (filled * 182) / total;
}

function smooth(share: number): number {
  'worklet';
  const clamped = Math.min(1, Math.max(0, share));
  return clamped * clamped * (3 - 2 * clamped);
}

function between(from: number, to: number, share: number): number {
  'worklet';
  return from + (to - from) * smooth(share);
}

function bump(share: number): number {
  'worklet';
  return share <= 0 || share >= 1 ? 0 : Math.sin(share * Math.PI);
}

export function restFrame(filled: number, total: number): StarFrame {
  'worklet';
  return {
    level: levelOf(filled, total),
    shadowLevel: filled >= total ? fullLevel : emptyLevel,
    shadowX: 6,
    shadowY: 6,
    wave: 0,
    backWave: 0,
    waveHeight: calmWave,
  };
}

export function starFrame({
  from,
  filled,
  total,
  elapsed,
  clock,
  glideElapsed,
}: StarMotionInput): StarFrame {
  'worklet';
  const rest = restFrame(filled, total);
  const isPouring = from !== filled;
  const pourShare = (elapsed - pourDelay) / rewardDurations.pour;
  const isFull = filled >= total;
  const level = isPouring
    ? between(levelOf(from, total), rest.level, pourShare) -
      7 * bump(pourShare * 2 - 1)
    : rest.level;
  const slosh =
    glideElapsed === null ? 0 : bump(glideElapsed / sloshMilliseconds);
  const sway = isFull ? Math.sin((clock / swayMilliseconds) * Math.PI) : 0;
  return {
    level,
    shadowLevel:
      isFull && isPouring
        ? between(
            emptyLevel,
            fullLevel,
            (elapsed - shadowDelay) / shadowMilliseconds,
          )
        : rest.shadowLevel + 72 * slosh,
    shadowX: 5 + sway,
    shadowY: 6.5 - 1.5 * sway + 14 * slosh,
    wave: -((clock / rewardDurations.wave) % 1) * waveLength,
    backWave: ((clock / (rewardDurations.wave * 1.5)) % 1) * waveLength,
    waveHeight: isPouring
      ? calmWave + pouringWave * bump(pourShare)
      : rest.waveHeight,
  };
}

export function liquidPath(level: number, shift: number, height: number) {
  'worklet';
  const waves = Array.from(
    { length: 10 },
    (_, index) => `q25 ${index % 2 ? height : -height} 50 0`,
  ).join(' ');
  return `M${(shift - 200).toFixed(1)} ${level.toFixed(1)} ${waves} V260 H-300 Z`;
}
