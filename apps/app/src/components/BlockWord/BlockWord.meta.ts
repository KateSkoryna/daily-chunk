import type { ComponentMeta } from '../meta';

export const blockWordMeta = {
  name: 'BlockWord',
  category: 'molecule',
  description:
    'The word DONE built from square blocks, always in Latin letters. The blocks fall in one by one: the four letters build at the same time, each from its bottom row up, every block dropping with gravity and a small squash; the last one jumps above its place from the start, ready to finish the word, until it is dropped by a tap or by the screen. When the lesson ends the blocks fly up and away.',
  spec: 'DESIGN.md §9 BlockWord, §11.1',
  props: {
    isLanded: 'True once the last block is in its place',
    isLeaving: 'True when the blocks fly away',
    isMotionReduced: 'True shows the finished word at once',
    isDisabled: 'True when a tap on the word does nothing',
    label: 'The accessible name of the button, from i18n',
    hint: 'The line under the word while the last block hovers, from i18n',
    onPress: 'Called by a tap anywhere on the word',
  },
  states: ['building', 'landed', 'leaving'],
  relationships: {
    composedOf: ['PressableFocus', 'Text'],
    pairsWith: ['SheriffStar'],
    usedIn: ['SectionDoneScreen'],
  },
  tokens: {
    color: ['primary', 'highlight', 'ring'],
    typography: ['label'],
    other: ['duration-fall'],
  },
  accessibility: ['The whole word is one named button; blocks are hidden'],
  aiHints: {
    useWhen: ['The section complete screen'],
    avoidWhen: ['A normal title: use GlitchTitle or Text'],
    invalid: ['Another word'],
  },
} satisfies ComponentMeta;
