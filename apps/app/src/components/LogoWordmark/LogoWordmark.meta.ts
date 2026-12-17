import type { ComponentMeta } from '../meta';

export const logoWordmarkMeta = {
  name: 'LogoWordmark',
  category: 'molecule',
  description:
    'The app mark in the header: the first word of the name to the left of the Sheriff badge and the second word to the right (Daily, the badge, Chunk), in the display font with the glitch offset of GlitchTitle (pink and cyan shadows). The whole group is one image named by the app name.',
  spec: 'DESIGN.md §9 LogoBadge, design/screens/Logo.dc.html (owner request, 2026-12-17)',
  props: {},
  states: ['default'],
  relationships: {
    composedOf: ['LogoBadge', 'GlitchTitle'],
    pairsWith: ['TopBar', 'HeaderStats'],
    usedIn: ['AppFrame'],
  },
  tokens: {
    color: ['highlight', 'ring'],
    typography: ['display-btn-sm'],
    spacing: ['2'],
  },
  accessibility: [
    'One image named by the app name; the words and the badge are hidden from a screen reader',
  ],
  aiHints: {
    useWhen: ['The app name in the header'],
    avoidWhen: [
      'A drawer or a place that needs the badge alone: use LogoBadge',
    ],
    invalid: ['Changing the order of the words around the badge'],
  },
} satisfies ComponentMeta;
