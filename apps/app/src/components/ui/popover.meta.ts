import type { ComponentMeta } from '../meta';

export const popoverMeta = {
  name: 'Popover',
  category: 'molecule',
  description:
    'A small panel that opens under a button, over the page, its shadow ending at the right edge of the button. Built on the React Native Reusables popover primitive and styled once here. Escape or a press outside closes it. The panel is never taller than half the screen; a long one scrolls, without a scrollbar.',
  base: 'popover',
  spec: 'DESIGN.md §9.2',
  props: {
    children: 'PopoverTrigger and PopoverContent',
    accessibilityLabel: 'Names the panel of PopoverContent, from i18n',
  },
  states: ['closed', 'open'],
  relationships: {
    composedOf: ['HardShadow'],
    pairsWith: ['Button', 'OptionList', 'CheckList'],
    usedIn: ['WordBankToolbar', 'SettingsScreen'],
    alternatives: {
      AlertDialog: 'A question that must be answered before going on',
    },
  },
  tokens: {
    color: ['ring', 'popover'],
    spacing: ['2'],
    other: ['rail', 'flashcard'],
  },
  accessibility: [
    'A dialog named by accessibilityLabel; focus moves into it',
    'Escape and a press outside close it, and focus returns to the trigger',
  ],
  aiHints: {
    useWhen: ['A short menu of choices that belongs to one button'],
    avoidWhen: ['A question before a destructive action: use AlertDialog'],
    invalid: ['No trigger button', 'A long page of content inside it'],
  },
} satisfies ComponentMeta;
