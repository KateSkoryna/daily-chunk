import type { ComponentMeta } from '../../components/meta';

export const bossLoadFailedScreenMeta = {
  name: 'BossLoadFailedScreen',
  category: 'organism',
  description:
    'What /boss shows when the round could not be prepared or saved: one line that says so, a primary Try again button and a secondary button back to base.',
  spec: 'plan.md step 4.6',
  props: {
    onRetry: 'Called by Try again',
    onHome: 'Called by Back to base',
  },
  states: ['default'],
  relationships: {
    composedOf: ['Screen', 'GlitchTitle', 'Button', 'Text'],
    pairsWith: ['BossScreen'],
    usedIn: ['/boss'],
  },
  tokens: {
    color: ['primary', 'ring'],
    typography: ['word-l'],
  },
  accessibility: [
    'The message is an alert, so a screen reader announces it',
    'Both ways out are real buttons',
  ],
  aiHints: {
    useWhen: ['The boss round failed to load or to save'],
    avoidWhen: ['The round is not ready yet: use BossListScreen'],
    invalid: ['Showing it while the round is simply loading'],
  },
} satisfies ComponentMeta;
