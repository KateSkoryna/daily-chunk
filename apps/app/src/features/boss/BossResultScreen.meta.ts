import type { ComponentMeta } from '../../components/meta';

export const bossResultScreenMeta = {
  name: 'BossResultScreen',
  category: 'organism',
  description:
    'The animated end of a boss round, like the end of a section: a passed round drops the block word, then the title and the XP count up, and the score row falls in. A failed round skips the block word and shows the same title, XP and score. A passed round has one button, back to base; a failed round also offers Try again. With reduced motion everything is shown at once.',
  spec: 'plan.md step 4.6',
  props: {
    passed: 'Whether the round was passed',
    correct: 'Right answers',
    total: 'Items in the round',
    xp: 'XP earned in the round',
    onRetry: 'Called by Try again (failed round only)',
    onHome: 'Called by Back to base',
  },
  states: ['passed', 'failed'],
  relationships: {
    composedOf: [
      'Screen',
      'GlitchTitle',
      'BlockWord',
      'BonusRow',
      'RewardMotion',
      'Button',
      'Text',
    ],
    pairsWith: ['BossScreen', 'SectionDoneScreen'],
    usedIn: ['/boss'],
  },
  tokens: {
    color: ['primary', 'highlight'],
    typography: ['display-btn', 'display-xl'],
  },
  accessibility: [
    'The result title and XP are a status, so a screen reader announces them',
    'The block word is a button that drops it at once; it is disabled once landed',
    'Reduced motion shows the final screen with no drop, fall or count',
  ],
  aiHints: {
    useWhen: ['The result of a finished boss round'],
    avoidWhen: ['The result of a lesson: use LessonSummary'],
    invalid: ['Try again on a passed round'],
  },
} satisfies ComponentMeta;
