import type { ComponentMeta } from '../meta';

export const avatarMeta = {
  name: 'Avatar',
  category: 'atom',
  description:
    'A cyan square with one letter and a hard shadow that stands for the person: the initial of their name. It is decorative and hidden from screen readers, because the name is always written next to it. The default size is for the account card, the small one for the menu.',
  spec: 'DESIGN.md §9.3, design/screens/Account.dc.html',
  props: {
    initial: 'One letter, already uppercase',
    size: 'default (4rem) or small (3rem, for the menu)',
  },
  variants: {
    size: 'default, small',
  },
  states: ['default'],
  relationships: {
    composedOf: ['HardShadow', 'Text'],
    usedIn: ['AccountCard', 'Drawer'],
    pairsWith: ['AccountCard'],
  },
  tokens: {
    color: ['success', 'success-foreground'],
    typography: ['display-num', 'display-btn-sm'],
    spacing: ['16', '12'],
  },
  accessibility: [
    'Hidden from screen readers; the name next to it carries the meaning',
  ],
  aiHints: {
    useWhen: ['Showing who the person is next to their name'],
    avoidWhen: ['A button: it is not pressable on its own'],
    invalid: ['More than one letter', 'Using it without the name beside it'],
  },
} satisfies ComponentMeta;
