import type { ComponentMeta } from '../meta';

export const optionListMeta = {
  name: 'OptionList',
  category: 'molecule',
  description:
    'A compact radio list for a small menu, such as a sort order. The picked row has a check and a yellow label. It is controlled.',
  spec: 'DESIGN.md §9.3',
  props: {
    options: 'The choices: a value and its translated label',
    value: 'The picked value (controlled)',
    onSelect: 'Called with the value of the pressed row',
    accessibilityLabel: 'Names the group for a screen reader, from i18n',
  },
  states: ['default', 'picked', 'focused'],
  relationships: {
    composedOf: ['PressableFocus', 'Text', 'Icon'],
    pairsWith: ['Popover'],
    usedIn: ['WordBankToolbar', 'SettingsScreen', 'AccountScreen'],
    alternatives: {
      OptionGrid: 'Large answer buttons in a task',
      SegmentedTabs: 'Two to four views that stay on the screen',
    },
  },
  tokens: {
    color: ['primary', 'foreground', 'ring'],
    typography: ['ui'],
    spacing: ['2', '6'],
    other: ['touch'],
  },
  accessibility: [
    'A radiogroup; each row is a radio with its checked state, at least 3rem tall',
    'The picked row has a check icon as well as the colour',
  ],
  aiHints: {
    useWhen: ['One choice out of a short list inside a menu'],
    avoidWhen: [
      'Answering a task: use OptionGrid',
      'Several choices at once: use CheckList',
    ],
    invalid: ['Hard-coded labels', 'Two options with the same label'],
  },
} satisfies ComponentMeta;
