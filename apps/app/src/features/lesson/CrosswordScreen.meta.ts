import type { ComponentMeta } from '../../components/meta';

export const crosswordScreenMeta = {
  name: 'CrosswordScreen',
  category: 'organism',
  description:
    'Task 2 of the lesson (web desktop: the grid and the task panel side by side, the share of the grid growing with its columns, half at 9 columns): find the lesson words in a crossword from a clue in the target language. Tapping a cell opens its word: a panel shows the clue with its translation, a line about the word and a lamp for a hint (a sentence with the word left out); the person types on their own keyboard. Every letter is checked at once; three wrong letters on a cell and Chunk fills it in. A link word joins the lesson words and does not count. When a word is solved the panel closes and the word is shown with its article; when all are solved Continue becomes active. In the phone app Continue hides while a word is open, under the phone keyboard.',
  spec: 'design/screens/Crossword.dc.html, CrosswordActive.dc.html; DESIGN.md §9.3',
  props: {
    continueButton: 'The SectionContinue button of the section, at the bottom',
    lessonNumber: 'The number of the lesson, shown in the header',
    xp: 'The XP earned so far in this lesson',
    puzzle:
      'The crossword: grid size, words with their clues, clue translations and hints, given cells',
    session:
      'Where the learner is: the open word, the letters, wrong tries, hints and solved words',
    targetLanguage: 'The target language, for the article of a solved word',
    doneSteps: 'The finished sections (from 1), for the stepper',
    taskNames: 'The names of the lesson tasks, for the stepper',
    onTaskSelect: 'Called with the number of the task picked in the stepper',
    onCellPress: 'Called with the key of a pressed cell',
    onKeyPress: 'Called with the letter of a pressed key',
    onHint: 'Called by the lamp: show the hint of the open word',
    onCloseClue: 'Called by the close button of the clue panel',
    onBack: 'Called by the back button: the list of sections',
    onClose: 'Called by the quit button',
  },
  states: [
    'start',
    'word open',
    'link word open',
    'wrong letter',
    'letter filled in',
    'hint shown',
    'word solved',
    'all solved',
  ],
  relationships: {
    composedOf: [
      'SectionContinue',
      'Screen',
      'LessonHeader',
      'TopBar',
      'SectionLabel',
      'Crossword',
      'LetterKeyboard',
      'Noun',
      'Icon',
      'Button',
    ],
    pairsWith: ['FlashcardsScreen', 'ListenScreen'],
    usedIn: ['/lesson/crossword'],
  },
  tokens: {
    color: [
      'card',
      'border',
      'ring',
      'muted-foreground',
      'destructive',
      'success',
      'foreground',
    ],
    typography: ['label-sm', 'body', 'body-sm', 'caption'],
    spacing: ['1', '2', '3'],
    other: ['touch'],
  },
  accessibility: [
    'The feedback line and the start or solved line are status messages, so a screen reader announces them',
    'A wrong letter shows a cross and says the letter in words, not only a pink border',
    'The lamp says whether the hint is used and is disabled after it',
    'Continue is disabled until every lesson word is solved',
  ],
  aiHints: {
    useWhen: ['The route of task 2: the crossword'],
    avoidWhen: ['Picking a missing word in a sentence: that is GapFillScreen'],
    invalid: [
      'Counting a link word in the score',
      'A hint that gives the answer or its translation away',
      'Hard-coded copy: it comes from i18n and the puzzle',
    ],
  },
} satisfies ComponentMeta;
