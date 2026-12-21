import type { ComponentMeta } from '../meta';

export const barChartMeta = {
  name: 'BarChart',
  category: 'molecule',
  description:
    'Upright bars with a value above each and a short label under each, for a few days, weeks or months. Bars are cyan, the current one is yellow and an empty one is a short dim stub. The labels sit at the bottom of the space the chart is given: it grows to fill its parent (at least 8rem tall). The whole chart is one picture with a spoken total.',
  spec: 'DESIGN.md §9.3, design/screens/Stats.dc.html',
  props: {
    bars: 'The bars in order: the label under it, the value, and whether it is the current day or week',
    accessibilityLabel:
      'The name of the picture, already translated, with the total, for example 24 words learned this week',
  },
  states: ['with values', 'all zero'],
  relationships: {
    pairsWith: ['Panel', 'SegmentedTabs'],
    usedIn: ['Stats'],
  },
  tokens: {
    color: ['chart-2', 'primary', 'secondary', 'muted-foreground'],
    typography: ['caption'],
    spacing: ['1', '2'],
  },
  accessibility: [
    'One image named by accessibilityLabel; the bars are not read one by one',
    'The values are also written as text above the bars, so colour never carries the meaning',
  ],
  aiHints: {
    useWhen: ['Showing a count per day or per week, up to about 12 bars'],
    avoidWhen: ['Showing progress to a goal: use LessonStepper'],
    invalid: [
      'A negative value',
      'A hard-coded label: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
