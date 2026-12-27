import type { ComponentMeta } from '../meta';

export const settingDropdownMeta = {
  name: 'SettingDropdown',
  category: 'molecule',
  description:
    'The control of a setting that has a list of choices: a DropdownButton that shows the current value and a Popover menu that opens under it. The menu content is given by the screen (an OptionList for one choice, a CheckList for several) and receives a function that closes the menu, so a one-choice list can close it after a pick.',
  spec: 'DESIGN.md §9.3',
  props: {
    value: 'The current choice as shown on the button, already translated',
    accessibilityLabel:
      'The name of the setting and its value, already translated; it must contain the value',
    menuLabel: 'The name of the open menu, already translated',
    children:
      'A function that gets closeMenu and returns the menu content (OptionList or CheckList)',
  },
  states: ['closed', 'open'],
  relationships: {
    composedOf: ['DropdownButton', 'Popover'],
    pairsWith: ['OptionList', 'CheckList', 'SettingText', 'ListGroup'],
    usedIn: ['SettingsScreen', 'AccountScreen'],
    alternatives: {
      SegmentedTabs: 'Two to four choices that fit on one row',
      Switch: 'A yes or no setting',
    },
  },
  tokens: {
    color: ['popover'],
  },
  accessibility: [
    'The button is named with the setting and its value',
    'The open menu is named; Escape and a press outside close it on the web',
  ],
  aiHints: {
    useWhen: ['A setting with five or more choices, or a multi-choice setting'],
    avoidWhen: ['Two to four choices: use SegmentedTabs on the row'],
    invalid: [
      'A menu without a name',
      'Calling closeMenu after a multi-choice toggle: the menu stays open until the person leaves it',
    ],
  },
} satisfies ComponentMeta;
