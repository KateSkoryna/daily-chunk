import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { BarChart } from './BarChart';
import { barChartMeta } from './BarChart.meta';

const weekBars = [
  { label: 'Mo', value: 4, isCurrent: false },
  { label: 'Tu', value: 5, isCurrent: false },
  { label: 'We', value: 0, isCurrent: false },
  { label: 'Th', value: 6, isCurrent: false },
  { label: 'Fr', value: 4, isCurrent: false },
  { label: 'Sa', value: 2, isCurrent: false },
  { label: 'Su', value: 4, isCurrent: true },
];

const monthBars = [
  { label: 'W1', value: 18, isCurrent: false },
  { label: 'W2', value: 22, isCurrent: false },
  { label: 'W3', value: 15, isCurrent: false },
  { label: 'W4', value: 25, isCurrent: false },
  { label: 'W5', value: 9, isCurrent: false },
  { label: 'W6', value: 0, isCurrent: false },
  { label: 'W7', value: 3, isCurrent: true },
];

const meta = {
  title: 'Components/BarChart',
  component: BarChart,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(barChartMeta) } },
    controls: { disable: true },
  },
  args: { bars: weekBars, accessibilityLabel: '25 words learned this week' },
  argTypes: {
    bars: {
      description:
        'The bars in order: label, value and whether it is the current day or week.',
    },
    accessibilityLabel: {
      description: 'The name of the picture, with the total.',
    },
  },
  render: (args) => (
    <View className="p-gutter">
      <BarChart {...args} />
    </View>
  ),
} satisfies Meta<typeof BarChart>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('img', { name: '25 words learned this week' }),
    ).toBeTruthy();
    expect(canvas.getByText('Mo')).toBeTruthy();
    expect(canvas.getByText('6')).toBeTruthy();
  },
};

export const Month: Story = {
  args: { bars: monthBars, accessibilityLabel: '92 words learned this month' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('img', { name: '92 words learned this month' }),
    ).toBeTruthy();
    expect(canvas.getByText('W7')).toBeTruthy();
    expect(canvas.getByText('25')).toBeTruthy();
  },
};

export const AllZero: Story = {
  args: {
    bars: weekBars.map((bar) => ({ ...bar, value: 0 })),
    accessibilityLabel: '0 words learned this week',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('img', { name: '0 words learned this week' }),
    ).toBeTruthy();
    expect(canvas.queryByText('0')).toBeNull();
  },
};
