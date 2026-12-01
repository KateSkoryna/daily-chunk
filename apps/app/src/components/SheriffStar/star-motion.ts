import { rewardDurations } from '../../lib/reward-durations';

const emptyLevel = 214;
const fullLevel = -12;
const firstLevel = 196;
const dropMilliseconds = 320;
const pourDelay = 300;
const shadowDelay = 1000;
const shadowMilliseconds = 1100;
const sloshMilliseconds = 1400;
const swayMilliseconds = 3600;
const waveLength = 100;

export type StarFrame = {
  level: number;
  shadowLevel: number;
  shadowX: number;
  shadowY: number;
  wave: number;
  backWave: number;
  drop: number | null;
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
  if (filled <= 0) return emptyLevel;
  if (filled >= total) return fullLevel;
  return firstLevel - (filled * 182) / total;
}

function smooth(share: number): number {
  const clamped = Math.min(1, Math.max(0, share));
  return clamped * clamped * (3 - 2 * clamped);
}

function between(from: number, to: number, share: number): number {
  return from + (to - from) * smooth(share);
}

function bump(share: number): number {
  return share <= 0 || share >= 1 ? 0 : Math.sin(share * Math.PI);
}

export function restFrame(filled: number, total: number): StarFrame {
  return {
    level: levelOf(filled, total),
    shadowLevel: filled >= total ? fullLevel : emptyLevel,
    shadowX: 6,
    shadowY: 6,
    wave: 0,
    backWave: 0,
    drop: null,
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
  const rest = restFrame(filled, total);
  const isPouring = from !== filled;
  const pourShare = (elapsed - pourDelay) / rewardDurations.pour;
  const isFull = filled >= total;
  const slosh =
    glideElapsed === null ? 0 : bump(glideElapsed / sloshMilliseconds);
  const sway = isFull ? Math.sin((clock / swayMilliseconds) * Math.PI) : 0;
  return {
    level: isPouring
      ? between(levelOf(from, total), rest.level, pourShare) -
        7 * bump(pourShare * 2 - 1)
      : rest.level,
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
    drop:
      isPouring && elapsed < dropMilliseconds
        ? between(
            -80,
            Math.max(0, levelOf(from, total) - 30),
            elapsed / dropMilliseconds,
          )
        : null,
  };
}

export function liquidPath(level: number, shift: number, height: number) {
  const waves = Array.from(
    { length: 10 },
    (_, index) => `q25 ${index % 2 ? height : -height} 50 0`,
  ).join(' ');
  return `M${(shift - 200).toFixed(1)} ${level.toFixed(1)} ${waves} V260 H-300 Z`;
}

export function dropPath(top: number) {
  const y = (offset: number) => (top + offset).toFixed(1);
  return `M100 ${y(0)} C108 ${y(12)} 110 ${y(16)} 110 ${y(20)} A10 10 0 0 1 90 ${y(20)} C90 ${y(16)} 92 ${y(12)} 100 ${y(0)} Z`;
}
