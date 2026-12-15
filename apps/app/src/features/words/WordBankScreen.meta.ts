import type { ComponentMeta } from '../../components/meta';

export const wordBankScreenMeta = {
  name: 'WordBankScreen',
  category: 'organism',
  description:
    'All saved words: four counters (total, learned, learning, new), a search over the word and its translation, tabs for all, new, learning and learned, buttons to sort and to filter by any parts of speech and, for nouns alone, by article, and one row per word with its translation and five review pips. It is controlled: the route holds the filter. Words are not edited here.',
  spec: 'design/screens/WordBank.dc.html (S11), plan.md step 4.4',
  props: {
    words: 'Every saved word',
    targetLanguage: 'The language being learned; supplies the article words',
    nativeLanguage: 'Which translation to show and search',
    filter:
      'Selected tab, parts of speech, article and search text (controlled)',
    onFilterChange: 'Called with the whole new filter on every change',
    sort: 'The order of the rows (controlled)',
    onSortChange: 'Called with the chosen order',
  },
  states: ['default', 'filtered', 'searching', 'no match', 'empty'],
  relationships: {
    composedOf: [
      'Screen',
      'TopBar',
      'GlitchTitle',
      'StatTile',
      'AnswerField',
      'SegmentedTabs',
      'WordBankToolbar',
      'ListGroup',
      'Noun',
      'ProgressPips',
    ],
    usedIn: ['/word-bank'],
  },
  tokens: {
    color: ['foreground', 'muted-foreground'],
    typography: ['display-l', 'option', 'body-sm'],
    spacing: ['4', '2'],
  },
  accessibility: [
    'The counters are plain text: number, then label',
    'The search field has a label; the placeholder is not the label',
    'Each row is a list item; its pips are an image named with the review stage',
  ],
  aiHints: {
    useWhen: ['The word bank route'],
    avoidWhen: ['Showing the words of one lesson: use LessonWords'],
    invalid: [
      'Editing or deleting words from this screen',
      'Hard-coded copy: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
