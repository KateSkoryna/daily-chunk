import type { ComponentMeta } from '../../components/meta';

export const wordBankToolbarMeta = {
  name: 'WordBankToolbar',
  category: 'organism',
  description:
    'The Sort and Filter buttons above the word list, on the right. Each opens a small popover over the list: Sort the choice of order, Filter every part of speech as checkboxes, any number at once, with the genders indented under noun, also checkboxes. The genders work only when noun is the only checked type. The filter button counts the checked types and genders. The filter and the order are controlled.',
  spec: 'DESIGN.md §9.3',
  props: {
    filter: 'The current filter (controlled)',
    onFilterChange: 'Called with the whole new filter',
    sort: 'The current order (controlled)',
    onSortChange: 'Called with the chosen order',
  },
  states: ['closed', 'sort open', 'filter open', 'filtered'],
  relationships: {
    composedOf: ['Button', 'Popover', 'OptionList', 'CheckList'],
    pairsWith: ['SegmentedTabs', 'ListGroup', 'AnswerField'],
    usedIn: ['WordBankScreen'],
  },
  tokens: {
    color: ['ring'],
    typography: ['display-btn-sm'],
    spacing: ['2'],
    other: ['touch'],
  },
  accessibility: [
    'Both buttons say what they do in words and carry aria-expanded',
    'Escape closes the open menu and focus returns to its button',
    'The number of active filters is written in the button name',
    'Sort choices are radios, types and genders are checkboxes',
  ],
  aiHints: {
    useWhen: ['Sorting and filtering the word bank list'],
    avoidWhen: ['A list with a single filter that fits in one row'],
    invalid: [
      'An enabled gender filter unless noun is the only checked type',
      'Hard-coded labels: they come from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
