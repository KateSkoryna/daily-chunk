import type { ComponentMeta } from '../../components/meta';

export const gapFillScreenMeta = {
  name: 'GapFillScreen',
  category: 'organism',
  description:
    'Task 6 of the lesson: sentences with a blank, one article gap and one word gap per lesson word (six for three words; owner, 2026-11-27), all on one scrolling screen: section A asks for the article form, section B for the word. Each sentence has a lamp on its right; tapping it shows the hint (the translation or the grammar rule) in a card above the sentence, one at a time, and tapping it again hides it. The person picks one option in every sentence and presses Check; then every blank and option shows the result and Continue takes the place of Check. The choices and the checked state belong to the screen that uses it.',
  spec: 'design/screens/GapFill.dc.html (S7), plan.md §4',
  props: {
    continueButton: 'The SectionContinue button of the section, at the bottom',
    lessonNumber: 'The number of the lesson, for the header',
    xp: 'The XP earned so far in this lesson',
    exercises:
      'The sentences, each with its kind (article or word), sentence parts, answer, options and hint; article sentences are shown in section A, word sentences in section B',
    choices: 'The chosen option of each sentence, by position, or null',
    isChecked: 'Whether the answers were checked; the result is shown',
    doneSteps: 'The finished sections (from 1), for the stepper',
    taskNames: 'The names of the seven tasks, for the stepper',
    onTaskSelect: 'Called with the number of the task picked in the stepper',
    onChoose: 'Called with the position of the sentence and the option picked',
    onBack: 'Called by the back button: the list of sections',
    onClose: 'Called by the quit button',
    onCheck: 'Called by the Check button',
  },
  states: ['open', 'checked'],
  relationships: {
    composedOf: [
      'SectionContinue',
      'Screen',
      'LessonHeader',
      'SectionLabel',
      'GapFill',
      'OptionGrid',
      'TipButton',
      'TipCard',
      'TopBar',
      'Button',
      'Text',
    ],
    pairsWith: ['TranslateScreen'],
    usedIn: ['/lesson/gap-fill'],
  },
  tokens: {
    color: ['border'],
    spacing: ['4', '5'],
  },
  accessibility: [
    'Each option group has a translated name with the number of its sentence; the options are radios',
    'Right and wrong are told by icons and a dashed border, not by colour alone',
    'Check stays disabled until every blank has an answer',
  ],
  aiHints: {
    useWhen: ['The route of task 6'],
    avoidWhen: ['A single gap outside a lesson: use GapFill'],
    invalid: [
      'A second primary button on the screen',
      'Hard-coded copy: it comes from the lesson data and i18n',
    ],
  },
} satisfies ComponentMeta;
