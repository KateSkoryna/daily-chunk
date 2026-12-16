import type { ComponentMeta } from '../../components/meta';

export const reviewListScreenMeta = {
  name: 'ReviewListScreen',
  category: 'organism',
  description:
    'The Daily review page. Today: how many words are due, about how long it takes at the top right in the pixel font in grey, such as 1 MIN (20 seconds a word, at least a minute) and the one Start button, or a line saying nothing is due. Below it the past reviews as the same bordered cards as the Lessons tab, one per day: a check, the date and Finished with the score; open, the answers, how many were right and how many missed. One card is open at a time. Opening the page never starts the review; only Start does.',
  spec: 'plan.md step 4.2 (owner change 2026-12-14)',
  props: {
    dueCount: 'How many words are due today; 0 shows the nothing-due line',
    days: 'Past review days, newest first, each with its answers and how many were right',
    onStart: 'Called by the Start button',
  },
  states: ['words due', 'nothing due', 'no past reviews'],
  relationships: {
    composedOf: [
      'Screen',
      'GlitchTitle',
      'SectionLabel',
      'LessonCard',
      'Icon',
      'Button',
      'Text',
    ],
    pairsWith: ['ReviewTaskScreen', 'ReviewDoneScreen'],
    usedIn: ['/review'],
  },
  tokens: {
    color: ['success', 'muted-foreground'],
    typography: ['label-sm', 'body', 'caption'],
  },
  accessibility: [
    'The title is a heading and the two sections are labelled',
    'A finished day is a button named by its text (Finished and the score), with the check as decoration; aria-expanded says whether it is open',
  ],
  aiHints: {
    useWhen: ['The Daily review page, before a review starts'],
    avoidWhen: ['During the review: use ReviewTaskScreen'],
    invalid: ['A second primary button', 'Hard-coded copy: it comes from i18n'],
  },
} satisfies ComponentMeta;
