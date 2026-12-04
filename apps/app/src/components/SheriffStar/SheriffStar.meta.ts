import type { ComponentMeta } from '../meta';

export const sheriffStarMeta = {
  name: 'SheriffStar',
  category: 'molecule',
  description:
    'The lesson progress as a glass of water: the star of the app mark fills from the bottom, one equal step per finished section. The water rises from the bottom only to the needed step, overshoots a little, settles and keeps waving. Only a full star has a pink shadow, which rises in the same way.',
  spec: 'DESIGN.md §9 SheriffStar, §11.1',
  props: {
    filled: 'How many sections are finished; a change pours the difference in',
    total: 'How many sections the lesson has',
    label: 'The line under the star and the name of the image, from i18n',
    isGliding: 'True while the star moves to the top; the shadow sloshes',
  },
  states: ['empty', 'partly filled', 'full', 'gliding'],
  relationships: {
    composedOf: ['Text'],
    pairsWith: ['BlockWord', 'BonusRow'],
    usedIn: ['SectionDoneScreen'],
  },
  tokens: {
    color: ['highlight', 'card', 'primary', 'background', 'muted-foreground'],
    typography: ['label'],
    other: ['star', 'duration-pour', 'duration-wave'],
  },
  accessibility: [
    'One image named by its label; the layers are drawing only',
    'Reduced motion shows the level and the shadow at rest, without waves',
  ],
  aiHints: {
    useWhen: ['Showing how many sections of the lesson are finished'],
    avoidWhen: ['The app mark in a header: use LogoBadge'],
    invalid: ['A level that does not match the finished sections'],
  },
} satisfies ComponentMeta;
