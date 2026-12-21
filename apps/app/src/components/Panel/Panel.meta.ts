import type { ComponentMeta } from '../meta';

export const panelMeta = {
  name: 'Panel',
  category: 'molecule',
  description:
    'A bordered dark card with a pink section label on the left and an optional small control or value on the right, then whatever goes inside. The Stats tab uses it for its charts and for Success and Challenge.',
  spec: 'DESIGN.md §9.3, design/screens/Stats.dc.html',
  props: {
    title: 'The section label, already translated',
    trailing:
      'Small content on the right of the label, such as a switch or a short value; left out when there is none',
    children: 'The content of the card',
    className: 'Extra classes; layout only',
  },
  states: ['default'],
  relationships: {
    composedOf: ['SectionLabel'],
    pairsWith: ['BarChart', 'RankedBars', 'InfoPopover'],
    usedIn: ['Stats'],
    alternatives: {
      HardShadow: 'A lifted card with a shadow, for the one main card',
    },
  },
  tokens: {
    color: ['border', 'card'],
    typography: ['label'],
    spacing: ['2', '3.5'],
  },
  accessibility: ['The title is a heading for the content under it'],
  aiHints: {
    useWhen: ['Grouping one chart or one list under a pink label'],
    avoidWhen: ['A list of rows: use ListGroup'],
    invalid: ['A hard-coded title: it comes from the i18n strings'],
  },
} satisfies ComponentMeta;
