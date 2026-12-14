import type { ComponentMeta } from '../../components/meta';

export const reviewDoneScreenMeta = {
  name: 'ReviewDoneScreen',
  category: 'organism',
  description:
    'The end of the daily review: a title, how many answers were right, the reviewed words in two groups (got it with a check, not yet with a cross; each row has the tag, the word and its translation), a line from Chunk and the button back to Home. This is where the words are shown for the first time, so the tasks stay a real test.',
  spec: 'plan.md step 4.2 (owner change 2026-12-10)',
  props: {
    results: 'The reviewed words, each with whether it was answered right',
    nativeLanguage: 'The language of the translations',
    onHome: 'Called by the button back to Home',
  },
  states: ['mixed', 'all right', 'all wrong'],
  relationships: {
    composedOf: [
      'Screen',
      'GlitchTitle',
      'SectionLabel',
      'ListGroup',
      'WordTag',
      'Icon',
      'TutorQuote',
      'Button',
      'Text',
    ],
    pairsWith: ['ReviewTaskScreen'],
    usedIn: ['/review/session'],
  },
  tokens: {
    color: ['success', 'highlight', 'foreground'],
    typography: ['word-l', 'body-sm'],
  },
  accessibility: [
    'The score is plain text, not an image',
    'Right and wrong are a check or cross with a translated name and the group heading, not colour alone',
  ],
  aiHints: {
    useWhen: ['After the last card of the review'],
    avoidWhen: ['The end of a lesson: use the lesson end screen'],
    invalid: ['A second primary button', 'Hard-coded copy: it comes from i18n'],
  },
} satisfies ComponentMeta;
