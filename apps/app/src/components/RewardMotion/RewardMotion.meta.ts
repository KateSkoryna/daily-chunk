import type { ComponentMeta } from '../meta';

export const rewardMotionMeta = {
  name: 'RewardMotion',
  category: 'molecule',
  description:
    'The small motions of the reward screens, shared by the section done screen and the Boss round result: FadeIn fades its content in, FallIn drops it from above after a delay, Fade fades it in or out as a flag changes, and Reward shows a title with an XP number that counts up. With reduced motion everything is shown at once and the number is final.',
  spec: 'DESIGN.md §11.1, SectionDoneScreen',
  props: {
    delay: 'FallIn: milliseconds to wait before the content falls in',
    isMotionReduced:
      'FallIn and Reward: true skips the motion and shows the end state',
    isShown: 'Fade: whether the content is visible',
    startsShown: 'Fade: whether it is visible from the first frame',
    title: 'Reward: the heading above the number, already translated',
    xp: 'Reward: the XP to count up to; a new value counts on from the last',
    countDelay: 'Reward: milliseconds to wait before the count starts',
    children: 'The content to move',
  },
  states: ['moving', 'at rest', 'reduced motion'],
  relationships: {
    composedOf: ['Text'],
    pairsWith: ['BonusRow', 'BlockWord'],
    usedIn: ['SectionDoneScreen', 'BossResultScreen'],
  },
  tokens: {
    color: ['foreground', 'primary'],
    typography: ['display-btn', 'display-xl'],
    spacing: ['1'],
    other: ['duration-fall', 'duration-reward'],
  },
  accessibility: [
    'The Reward title is a heading and the number is plain text; a screen reader reads the number as it counts',
    'Reduced motion shows the final state with no falling, fading or counting',
  ],
  aiHints: {
    useWhen: [
      'A reward screen needs a number that counts up or rows that fall in',
    ],
    avoidWhen: [
      'Moving ordinary content: reward motion is for the end screens',
    ],
    invalid: ['Ignoring reduced motion: pass the value of useReducedMotion'],
  },
} satisfies ComponentMeta;
