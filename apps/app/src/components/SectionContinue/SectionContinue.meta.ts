import type { ComponentMeta } from '../meta';

export const sectionContinueMeta = {
  name: 'SectionContinue',
  category: 'molecule',
  description:
    'The button at the bottom of a lesson section. It is inactive until the app sees that the section is finished, then it opens the section complete screen.',
  spec: 'DESIGN.md §11.1',
  props: {
    isReady: 'Whether the section is finished, now or earlier in this lesson',
    hasFailed: 'Whether saving the section failed; shows a notice',
    onContinue: 'Called when the player goes on',
  },
  states: ['inactive', 'active', 'save failed'],
  relationships: {
    composedOf: ['Button', 'Notice', 'Text'],
    usedIn: [
      'FlashcardsScreen',
      'CrosswordScreen',
      'ListenScreen',
      'ReadQuizScreen',
      'AnswerScreen',
      'GapFillScreen',
      'TranslateScreen',
    ],
  },
  tokens: { color: ['primary'], spacing: ['4'] },
  accessibility: [
    'A disabled button tells a screen reader that the section is not finished',
    'A second tap right after the last answer does not leave the section',
  ],
  aiHints: {
    useWhen: ['The end of a lesson section'],
    avoidWhen: ['The section complete screen: it has its own button'],
    invalid: ['Next to another primary button'],
  },
} satisfies ComponentMeta;
