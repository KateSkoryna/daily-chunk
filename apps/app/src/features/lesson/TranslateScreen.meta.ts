import type { ComponentMeta } from '../../components/meta';

export const translateScreenMeta = {
  name: 'TranslateScreen',
  category: 'organism',
  description:
    'Task 7 of the lesson: three sentences in the native language, one at a time, to write in German, with a counter, the lesson words to use and a text box. After Check the result box shows a right answer, or the answer with its fix (or the right sentence when a word is missing or extra) and a short explanation; right under the task sit Check (secondary, with the check icon) and, below it, TaskNavigator with Previous and Next (Next is inactive until the sentence is checked and on the last one). Changing the text hides the result so it can be checked again. Continue becomes active once every sentence is checked. The dictate button comes back when dictation is added.',
  spec: 'design/screens/Translate.dc.html (S8), plan.md §4',
  props: {
    continueButton: 'The SectionContinue button of the section, at the bottom',
    lessonNumber: 'The number of the lesson, for the header',
    xp: 'The XP earned so far in this lesson',
    nativeLanguage: 'The language of the prompt; part of the task name',
    targetLanguage: 'The language to write; part of the task name',
    prompt: 'The sentence to translate, in the native language',
    sentenceNumber: 'The number of the shown sentence, from 1',
    sentenceCount: 'How many sentences the task has',
    isLast: 'True on the last sentence; Next is inactive',
    isSentenceChecked: 'True once the shown sentence was checked; enables Next',
    wordsToUse:
      'The lesson words the answer should use; the Use row is hidden when empty',
    answer: 'The typed answer',
    feedback:
      'null before the check; then correct, or almost with the wrong word (empty when a word is missing), the right word (empty when a word is extra), the right sentence and the explanation',
    isChecking:
      'True while the check runs; Check is disabled and the text box is read-only',
    hasCheckFailed: 'True when the last check failed; shows a notice',
    doneSteps: 'The finished sections (from 1), for the stepper',
    taskNames: 'The names of the lesson tasks, for the stepper',
    onTaskSelect: 'Called with the step index when a stepper step is pressed',
    onAnswerChange: 'Called with the new text on every change',
    onBack: 'Called by the back button: the list of sections',
    onClose: 'Called by the quit button',
    onCheck: 'Called by the Check button',
    onPreviousSentence: 'Called by Previous: the task before, as it was left',
    onNextSentence:
      'Called by Next, which is inactive until the task is answered and on the last task',
  },
  states: [
    'empty',
    'typed',
    'checking',
    'check failed',
    'almost',
    'correct',
    'last sentence',
    'all checked',
  ],
  relationships: {
    composedOf: [
      'TaskNavigator',
      'SectionContinue',
      'Screen',
      'LessonHeader',
      'SectionLabel',
      'Notice',
      'WordTag',
      'Textarea',
      'TopBar',
      'AnswerFeedback',
      'CorrectionSentence',
      'Button',
      'Icon',
      'Text',
    ],
    pairsWith: ['GapFillScreen'],
    usedIn: ['/lesson/translate'],
  },
  tokens: {
    color: ['border', 'card', 'muted-foreground'],
    typography: ['reading', 'ui', 'option', 'caption'],
    spacing: ['2', '2.5', '3.5', '4'],
  },
  accessibility: [
    'The text box has a name from i18n',
    'The result is announced as a status; the fix is told in words, not only shown by strike-through',
    'Check stays disabled while the answer is empty, the check runs or a result is shown',
    'Previous and Next are real buttons that report disabled until they can be used',
  ],
  aiHints: {
    useWhen: ['The route of task 7'],
    avoidWhen: ['Choosing from options: use the GapFillScreen'],
    invalid: [
      'A second primary button on the screen',
      'Hard-coded copy: it comes from the lesson data and i18n',
    ],
  },
} satisfies ComponentMeta;
