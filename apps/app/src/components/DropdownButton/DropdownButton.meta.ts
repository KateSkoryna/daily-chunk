import type { ComponentMeta } from '../meta';

export const dropdownButtonMeta = {
  name: 'DropdownButton',
  category: 'atom',
  description:
    'A quiet button that shows the current value of a setting and opens a menu to change it. A dark field with a strong border, the value in plain text and a small down arrow; no accent colour, so several can sit side by side without competing. It is only the trigger: the menu is a Popover.',
  spec: 'DESIGN.md §9.3',
  props: {
    value: 'The current choice, already translated',
    accessibilityLabel:
      'The name of the setting and its value, already translated; it must contain the value',
    onPress: 'Normally given by PopoverTrigger',
    className: 'Extra classes; layout only',
  },
  states: ['idle'],
  relationships: {
    composedOf: ['PressableFocus', 'Text', 'Icon'],
    pairsWith: ['Popover', 'OptionList', 'CheckList'],
    usedIn: ['SettingDropdown'],
    alternatives: {
      Button: 'An action such as Save or Start: use Button',
      SegmentedTabs: 'Two or three always visible choices',
    },
  },
  tokens: {
    color: ['input', 'card', 'foreground', 'muted-foreground'],
    typography: ['ui'],
    spacing: ['3', '2'],
    other: ['touch'],
  },
  accessibility: [
    'A button named with the setting and its value',
    'At least 3rem tall',
    'The arrow is decorative',
  ],
  aiHints: {
    useWhen: ['A setting with a value that opens a list to pick from'],
    avoidWhen: ['An action: use Button', 'A yes or no setting: use Switch'],
    invalid: ['Putting colour on the value', 'Hard-coded value text'],
  },
} satisfies ComponentMeta;
