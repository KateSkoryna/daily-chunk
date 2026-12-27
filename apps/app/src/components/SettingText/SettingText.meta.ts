import type { ComponentMeta } from '../meta';

export const settingTextMeta = {
  name: 'SettingText',
  category: 'atom',
  description:
    'The name of a setting with a short explanation under it. It goes in the body of a ListGroup row, with the control of the setting on the right.',
  spec: 'DESIGN.md §9.3',
  props: {
    title: 'The name of the setting, already translated',
    hint: 'One short line that says what the setting changes, already translated',
  },
  states: ['default'],
  relationships: {
    composedOf: ['Text'],
    pairsWith: ['ListGroup', 'SettingDropdown', 'SegmentedTabs'],
    usedIn: ['SettingsScreen', 'AccountScreen'],
  },
  tokens: {
    color: ['foreground', 'muted-foreground'],
    typography: ['ui', 'caption'],
  },
  accessibility: [
    'Plain text; the control next to it carries its own accessible name',
  ],
  aiHints: {
    useWhen: ['A setting row whose meaning is not obvious from its name'],
    avoidWhen: ['A row that is only a value: use ListGroup.Row with Text'],
    invalid: ['A hint longer than one short sentence', 'Hard-coded text'],
  },
} satisfies ComponentMeta;
