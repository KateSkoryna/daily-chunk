import type { ComponentMeta } from '../meta';

export const switchMeta = {
  name: 'Switch',
  category: 'atom',
  description:
    'A square on and off control for a setting that applies at once. On: a muted-foreground border and knob, on the right. Off: an input-colour border and knob, on the left. The track stays dark and the knob slides between the two sides. Built on the React Native Reusables switch primitive and styled once here. It owns no state: the screen holds the value.',
  base: 'switch',
  spec: 'DESIGN.md §9.2',
  props: {
    checked: 'Whether the setting is on (controlled)',
    onCheckedChange: 'Called with the new value when the switch is pressed',
    label: 'The accessible name, already translated, the same as the row label',
    disabled: 'Turns the control off for input and dims it',
    className: 'Extra classes; layout only',
  },
  states: ['off', 'on', 'disabled', 'focused'],
  relationships: {
    composedOf: ['PressableFocus'],
    alternatives: {
      SegmentedTabs: 'Picking one of two or more named views',
      CheckList: 'Choosing several items in a list, as in CheckList',
    },
  },
  tokens: {
    color: ['input', 'card', 'muted-foreground'],
    spacing: ['1', '6', '9', '16'],
    other: ['touch', 'duration-drawer'],
  },
  accessibility: [
    'Role switch with its checked state, named by label',
    'On and off differ by the knob position, not by colour alone',
    'At least 3rem square to press',
    'The knob does not slide with reduced motion',
  ],
  aiHints: {
    useWhen: ['A setting that is on or off and saves at once'],
    avoidWhen: ['An action such as Save or Delete: use Button'],
    invalid: ['No label', 'A switch that needs a Save button to take effect'],
  },
} satisfies ComponentMeta;
