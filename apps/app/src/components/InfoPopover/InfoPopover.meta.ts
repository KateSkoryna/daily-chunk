import type { ComponentMeta } from '../meta';

export const infoPopoverMeta = {
  name: 'InfoPopover',
  category: 'molecule',
  description:
    'A small cyan question mark that opens a short explanation in a popover, for a card or section whose meaning is not obvious. It sits in the corner of the thing it explains. The button looks small; padding with a matching negative margin widens its touch area without moving anything.',
  spec: 'DESIGN.md §9.2',
  props: {
    label:
      'The accessible name of the button and of the panel, already translated, for example What does Success mean?',
    children: 'The explanation: one or two short sentences, already translated',
  },
  states: ['closed', 'open', 'focused'],
  relationships: {
    composedOf: ['Popover', 'PressableFocus', 'Icon', 'Text'],
    pairsWith: ['Panel'],
    usedIn: ['Stats'],
    alternatives: {
      TipButton: 'A tip about one word, shown in a card under it',
    },
  },
  tokens: {
    color: ['ring'],
    typography: ['body-sm'],
    spacing: ['3'],
  },
  accessibility: [
    'A button named by label; the icon is decorative',
    'Escape and a press outside close the panel, and focus returns to the button',
    'The touch area is under 3rem on purpose, widened with padding (an owner-approved exception)',
  ],
  aiHints: {
    useWhen: [
      'Explaining what a number or a section means, in a sentence or two',
    ],
    avoidWhen: [
      'A tip about a word: use TipButton and TipCard',
      'A choice between options: use Popover with OptionList',
    ],
    invalid: [
      'Long text or several paragraphs',
      'A hard-coded label or text: both come from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
