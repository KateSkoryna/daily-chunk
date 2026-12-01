import type { ComponentMeta } from '../meta';

export const taskNavigatorMeta = {
  name: 'TaskNavigator',
  category: 'molecule',
  description:
    'Previous and Next under a task, to move between the tasks inside one lesson section. Centred on a phone, on the left from tablet.',
  spec: 'DESIGN.md §11.1',
  props: {
    canGoBack: 'False on the first task; Previous is inactive then',
    canGoOn:
      'False until the task is answered, and on the last task; Next is inactive then',
    onPrevious: 'Called by Previous',
    onNext: 'Called by Next',
  },
  states: ['first task', 'task in the middle', 'last task'],
  relationships: {
    composedOf: ['Button', 'Text'],
    pairsWith: ['SectionContinue'],
    usedIn: ['ReadQuizScreen', 'AnswerScreen', 'TranslateScreen'],
    alternatives: { CardNavigator: 'Cards that can be swiped' },
  },
  tokens: { color: ['ring'], spacing: ['2.5'] },
  accessibility: ['Both are real buttons that report when they are disabled'],
  aiHints: {
    useWhen: ['Tasks of one section that are shown one at a time'],
    avoidWhen: ['Moving between sections: use SectionContinue or the stepper'],
    invalid: ['Next that skips a task without an answer'],
  },
} satisfies ComponentMeta;
