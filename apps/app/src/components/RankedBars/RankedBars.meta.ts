import type { ComponentMeta } from '../meta';

export const rankedBarsMeta = {
  name: 'RankedBars',
  category: 'molecule',
  description:
    'Horizontal bars, one row per group: the label on the left and the number on the right, with a cyan bar on a dim track under them. The rows come already sorted, the largest first. The whole chart is one picture with a spoken total.',
  spec: 'DESIGN.md §9.3',
  props: {
    rows: 'The rows in the order to show: the label and the value; the bar length is relative to the largest value',
    accessibilityLabel:
      'The name of the picture, already translated, with the total, for example 9 words by part of speech',
  },
  states: ['with values', 'all zero'],
  relationships: {
    pairsWith: ['Panel', 'BarChart'],
    usedIn: ['Stats'],
  },
  tokens: {
    color: ['chart-2', 'secondary'],
    typography: ['caption'],
    spacing: ['1', '2'],
  },
  accessibility: [
    'One image named by accessibilityLabel; the rows are not read one by one',
    'The value is also written as a number at the end of each row',
  ],
  aiHints: {
    useWhen: ['Comparing the size of a few groups, such as word types'],
    avoidWhen: ['Showing a count over time: use BarChart'],
    invalid: [
      'A negative value',
      'A hard-coded label: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
