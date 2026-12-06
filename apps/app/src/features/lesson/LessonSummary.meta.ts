import type { ComponentMeta } from '../../components/meta';

export const lessonSummaryMeta = {
  name: 'LessonSummary',
  category: 'organism',
  description:
    'The summary under the bonuses at the lesson end: the day streak and the accuracy as two stat tiles, Chunk’s comment, and the words that were added to review with when they come back. It has no title and no button; SectionDoneScreen holds it.',
  spec: 'design/screens/Done.dc.html (S9), plan.md §4',
  props: {
    streakDays: 'The streak in days after this lesson',
    accuracyPercent:
      'The share of right answers in the lesson; without it the accuracy tile is not shown',
    reviewWords:
      'The words that were added to review; without any, Chunk’s comment and the list are not shown',
  },
  states: ['default', 'without accuracy', 'without new words'],
  relationships: {
    composedOf: [
      'StatTile',
      'TutorQuote',
      'SectionLabel',
      'ListGroup',
      'WordTag',
      'Text',
    ],
    pairsWith: ['SectionDoneScreen'],
    usedIn: ['SectionDoneScreen'],
  },
  tokens: {
    color: ['success', 'highlight'],
    typography: ['caption', 'option'],
    spacing: ['2', '4'],
  },
  accessibility: [
    'The stat tiles read as their number and label',
    'Every word of the list is a row with its article and lemma',
  ],
  aiHints: {
    useWhen: ['The lesson end, below the bonuses'],
    avoidWhen: ['A summary outside a lesson: use the Stats screen'],
    invalid: [
      'A button inside: the one primary button belongs to the screen',
      'Hard-coded copy: it comes from i18n and the lesson data',
    ],
  },
} satisfies ComponentMeta;
