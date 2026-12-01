import type { ComponentMeta } from '../meta';

export const letterKeyboardMeta = {
  name: 'LetterKeyboard',
  category: 'molecule',
  description:
    'Typing single letters into the crossword with the keyboard the person already has (owner, 2026-11-30): the keys of a laptop, or the system keyboard of a phone. A hidden one-letter field takes the focus; every typed letter is passed on in upper case. On the web letters also count when another control has the focus, and Escape calls onDismiss; in the phone app closing the keyboard does.',
  spec: 'design/screens/CrosswordActive.dc.html; DESIGN.md §9.3',
  props: {
    label: 'The accessible name of the hidden field, already translated',
    focusKey: 'A new value gives the field the focus again',
    onKeyPress: 'Called with the typed letter',
    onDismiss: 'Called by Escape, or when the phone keyboard is closed',
    className: 'Extra classes; layout only',
  },
  states: ['listening'],
  relationships: {
    pairsWith: ['Crossword'],
    usedIn: ['CrosswordScreen'],
  },
  tokens: { color: [] },
  accessibility: [
    'The hidden field is named by label',
    'Tab still moves to every other control; shortcuts are left alone',
  ],
  aiHints: {
    useWhen: ['Typing letters into the crossword'],
    avoidWhen: [
      'Typing words or sentences: use a text field and the system keyboard',
    ],
    invalid: ['Drawing keys on the screen'],
  },
} satisfies ComponentMeta;
