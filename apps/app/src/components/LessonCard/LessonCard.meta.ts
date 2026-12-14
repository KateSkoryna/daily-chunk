import type { ComponentMeta } from '../meta';

export const lessonCardMeta = {
  name: 'LessonCard',
  category: 'organism',
  description:
    'One lesson in the Lessons tab, closed or open. The head is one button: the lesson number in cyan, a head slot (an unfinished lesson shows the progress of its sections and the percent, a finished one its name, when it was finished and its word count) and an arrow, down while closed and up while open. Open, a body under a line holds what the screen passes in: the stats row (LessonCard.Stats with LessonCard.Stat for sections, accuracy and XP) and the row with the words of the lesson. It is controlled: the screen keeps one card open at a time.',
  spec: 'DESIGN.md §9.3, design/screens LessonsClosed, LessonsUnfinishedOpen, LessonsFinishedOpen',
  props: {
    number: 'The lesson number shown on the left',
    marker:
      'Something else on the left instead of the number, for example a check on a finished review day',
    head: 'What the head shows beside the number: a LessonStepper or a name with a caption line',
    isOpen: 'Whether the body is shown',
    onToggle: 'Called when the head is pressed',
    children: 'The body while open',
    'Stat label': 'The small label over a stat, already translated',
    'Stat value': 'The value, already formatted',
    'Stat tone': 'plain (sections), accuracy (cyan) or xp (yellow)',
  },
  variants: {
    unfinished:
      'The head shows the section progress and the body ends with Continue lesson',
    finished:
      'The head shows when it was finished and the body repeats the full progress',
  },
  states: ['closed', 'open', 'focused'],
  relationships: {
    composedOf: ['PressableFocus', 'Icon', 'Text'],
    pairsWith: ['LessonStepper', 'LessonWords', 'Button', 'SectionLabel'],
    usedIn: ['Lessons tab'],
  },
  tokens: {
    color: [
      'card',
      'border',
      'input',
      'ring',
      'primary',
      'foreground',
      'muted-foreground',
    ],
    typography: ['display-btn', 'caption'],
    spacing: ['1', '2', '2.5', '3', '4', '8'],
    other: ['touch'],
  },
  accessibility: [
    'The head is a button named by its text; aria-expanded says whether the lesson is open',
    'The arrow is decorative',
    'Stats are plain text: the label, then the value',
  ],
  aiHints: {
    useWhen: ['Listing lessons that open to show their statistics'],
    avoidWhen: [
      'A row that only links somewhere: use ListGroup.Row',
      'The lesson the person is in: use the LessonHeader',
    ],
    invalid: [
      'More than one open card with a primary button on a screen',
      'Keeping the open state inside the card: it is controlled',
      'Hard-coded labels',
    ],
  },
} satisfies ComponentMeta;
