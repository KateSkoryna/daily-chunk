import type { ComponentMeta } from '../meta';

export const bossRoundPendingMeta = {
  name: 'BossRoundPending',
  category: 'molecule',
  description:
    'A Boss round that is ready to play, in the Not finished list: a lock, the title "Boss round 3" with the lessons it is made of under it ("Lessons 11–15"), and a compact secondary Start button with a still filled cyan bell in front of its word. Every full group of five finished lessons that has not been passed gets one, so a user with 21 finished lessons sees four.',
  spec: 'BossListScreen, plan.md step 4.6 (owner request, 2026-12-17)',
  props: {
    number: 'The round number',
    lessonNumbers:
      'The numbers of the five finished lessons the round is made of, smallest first',
    onStart: 'Called by Start; starts this round',
  },
  states: ['default'],
  relationships: {
    composedOf: ['Icon', 'Button', 'Text'],
    pairsWith: ['BossRoundProgress', 'BossRoundRow'],
    usedIn: ['BossListScreen'],
  },
  tokens: {
    color: ['muted-foreground', 'card', 'border'],
    typography: ['label-sm', 'caption'],
    spacing: ['2', '3', '4'],
  },
  accessibility: [
    'The lock is decoration: the section label Not finished says it in words',
    'Start is a real button; the bell is decoration',
  ],
  aiHints: {
    useWhen: ['A round whose lessons are finished and that is not passed yet'],
    avoidWhen: [
      'A round that was passed or failed: use BossRoundRow',
      'Lessons that do not exist yet',
    ],
    invalid: ['Showing a round for lessons the user has not finished'],
  },
} satisfies ComponentMeta;
