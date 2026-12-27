import type { ComponentMeta } from '../meta';

export const segmentedTabsMeta = {
  name: 'SegmentedTabs',
  category: 'molecule',
  description:
    'A bordered row of tabs, each as wide as its label needs, that picks one filter or view, for example New, Learning and Learned in the word bank. The selected tab has a raised fill and a yellow label. Built on the React Native Reusables tabs primitive (roles, arrow keys) and styled once here. It owns no state: the screen holds the selected value.',
  base: 'tabs',
  spec: 'DESIGN.md §9.3',
  props: {
    value: 'The selected tab (controlled), the value of one SegmentedTabs.Tab',
    onValueChange: 'Called with the value of the tab that was chosen',
    label: 'The accessible name of the tab list, already translated',
    size: 'default (full row) or small (compact buttons for the corner of a card; the touch area is widened by 8 beyond what you see)',
    children: 'SegmentedTabs.Tab items, two to four of them',
    className: 'Extra classes; layout only',
  },
  states: ['default', 'selected', 'focused'],
  relationships: {
    composedOf: ['PressableFocus', 'Text'],
    pairsWith: ['ProgressPips', 'StatTile'],
    usedIn: ['Word bank', 'Settings'],
    alternatives: {
      StepIndicator: 'Parts of one task, with numbers, in a lesson',
      ArticlePicker: 'Picking an answer, not a view',
    },
  },
  tokens: {
    color: ['border', 'popover', 'primary', 'muted-foreground', 'ring'],
    typography: ['ui', 'caption'],
    spacing: ['1', '2'],
    other: ['touch'],
  },
  accessibility: [
    'A tab list named by label; every tab has the tab role and aria-selected',
    'Arrow keys move the selection on the web, as the tabs primitive does',
    'Every tab is at least 3rem tall; the focus ring comes from PressableFocus',
    'The selected tab differs by fill and label colour, and by aria-selected',
  ],
  aiHints: {
    useWhen: ['Switching between two to four filters or views of one list'],
    avoidWhen: [
      'Choosing an answer in a task: use ArticlePicker or OptionGrid',
      'Moving through the parts of a lesson task: use StepIndicator',
    ],
    invalid: [
      'A value that no SegmentedTabs.Tab has',
      'More than four tabs: they no longer fit in one row on a phone',
      'Hard-coded labels: they come from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
