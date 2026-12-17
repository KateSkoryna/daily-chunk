import type { ComponentMeta } from '../meta';

export const bossRoundRowMeta = {
  name: 'BossRoundRow',
  category: 'molecule',
  description:
    'One past Boss round in a flat row, nothing opens: a check (passed) or a cross (failed) named for screen readers, the title "Boss round 1" with the date under it, then the XP earned, the Lives squares (the lost lives empty; they show the mistakes) and a compact secondary Retake button with the `retry` icon in front of its word that plays the same lessons again, as often as wanted. On a narrow screen the right group wraps under the title. A round saved before mistakes were stored has no squares.',
  spec: 'BossListScreen, plan.md step 4.6 (owner request, 2026-12-17)',
  props: {
    number:
      'The round number; attempts and retakes of the same lessons share one',
    passed: 'Whether the round was passed',
    finishedAt: 'When the round ended, as an ISO date',
    xp: 'XP the round gave',
    lessonNumbers:
      'Optional. The numbers of the lessons the round was made of, smallest first; shown as ranges such as Lessons 2–4, 6–7, so gaps stay visible',
    mistakes:
      'Optional. Lives lost; without it the squares and the count are left out',
    onStart: 'Called by Retake; replays the same lessons',
  },
  states: ['passed', 'failed', 'saved before mistakes were stored'],
  relationships: {
    composedOf: ['Icon', 'Lives', 'Button', 'Text'],
    pairsWith: ['BossRoundProgress'],
    usedIn: ['BossListScreen'],
  },
  tokens: {
    color: [
      'success',
      'destructive',
      'primary',
      'muted-foreground',
      'card',
      'border',
    ],
    typography: ['label-sm', 'caption', 'display-btn'],
    spacing: ['2', '3', '4'],
  },
  accessibility: [
    'A check or a cross plus the written result, never colour alone',
    'The lives are one image with a name',
    'Retake is a real button',
  ],
  aiHints: {
    useWhen: ['Listing past Boss rounds'],
    avoidWhen: ['Playing a round or showing its result'],
    invalid: ['Making the row open and close'],
  },
} satisfies ComponentMeta;
