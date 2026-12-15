import type { ComponentMeta } from '../meta';

export const screenHeaderMeta = {
  name: 'ScreenHeader',
  category: 'organism',
  description:
    'The fixed strip above a Screen: it has the same side padding and scanlines and takes the top safe area. It holds what stays while pages change.',
  spec: 'DESIGN.md §9.3',
  props: { children: 'The content of the strip, usually a TopBar' },
  states: ['default'],
  relationships: { pairsWith: ['Screen', 'TopBar'], usedIn: ['AppFrame'] },
  tokens: {
    color: ['background'],
    spacing: ['gutter', '2'],
    other: ['safe-area'],
  },
  accessibility: ['It adds nothing for a screen reader'],
  aiHints: {
    useWhen: ['A header that must not move or redraw between pages'],
    avoidWhen: ['A header that belongs to one screen: put it inside Screen'],
    invalid: ['A second one on the same page'],
  },
} satisfies ComponentMeta;
