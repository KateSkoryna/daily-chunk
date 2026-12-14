import type { ComponentMeta } from '../meta';

export const checkListMeta = {
  name: 'CheckList',
  category: 'molecule',
  description:
    'A compact list of checkboxes for a small menu, such as the word types of a filter. Any number of rows can be checked. A checked row has a check in its box and a yellow label. It is controlled. CheckList.Row is one checkbox; CheckList.Sub is an indented group of rows that belong to the row above it.',
  spec: 'DESIGN.md §9.3',
  props: {
    accessibilityLabel: 'Names the group for a screen reader, from i18n',
    children: 'CheckList.Row items and CheckList.Sub groups',
    'Row.label': 'The translated name of the choice',
    'Row.isChecked': 'Whether the row is checked (controlled)',
    'Row.onCheckedChange': 'Called with the new checked state',
    'Row.isDisabled': 'Switches the row off; it must be unchecked',
    'Sub.accessibilityLabel': 'Names the indented group, from i18n',
  },
  states: ['unchecked', 'checked', 'disabled', 'focused'],
  relationships: {
    composedOf: ['PressableFocus', 'Text', 'Icon'],
    pairsWith: ['Popover'],
    usedIn: ['WordBankToolbar'],
    alternatives: {
      OptionList: 'Exactly one choice out of a short list',
      SegmentedTabs: 'Two to four views that stay on the screen',
    },
  },
  tokens: {
    color: [
      'primary',
      'foreground',
      'muted-foreground',
      'input',
      'border',
      'ring',
    ],
    typography: ['ui'],
    spacing: ['2', '8'],
    other: ['touch'],
  },
  accessibility: [
    'A named group; each row is a checkbox with its checked state, at least 3rem tall',
    'Space toggles a row on the web',
    'A checked row has a check icon as well as the colour',
  ],
  aiHints: {
    useWhen: ['Several choices at once out of a short list inside a menu'],
    avoidWhen: ['Only one choice is allowed: use OptionList'],
    invalid: ['Hard-coded labels', 'Two rows with the same label'],
  },
} satisfies ComponentMeta;
