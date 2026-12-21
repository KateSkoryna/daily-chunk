import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { RankedBars } from './RankedBars';
import { rankedBarsMeta } from './RankedBars.meta';

const rows = [
  { label: 'Noun', value: 6 },
  { label: 'Verb', value: 2 },
  { label: 'Adjective', value: 1 },
  { label: 'Adverb', value: 0 },
];

const meta = {
  title: 'Components/RankedBars',
  component: RankedBars,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(rankedBarsMeta) } },
    controls: { disable: true },
  },
  args: { rows, accessibilityLabel: '9 words by part of speech' },
  argTypes: {
    rows: {
      description:
        'The rows in the order to show: label and value. The bar length is relative to the largest value.',
    },
    accessibilityLabel: {
      description: 'The name of the picture, with the total.',
    },
  },
  decorators: [
    (Story) => (
      <View className="w-56 p-gutter">
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof RankedBars>;

export default meta;

type Story = StoryObj<typeof RankedBars>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('img', { name: '9 words by part of speech' }),
    ).toBeTruthy();
    expect(canvas.getByText('Noun')).toBeTruthy();
    expect(canvas.getByText('6')).toBeTruthy();
  },
};

export const AllZero: Story = {
  args: {
    rows: rows.map((row) => ({ ...row, value: 0 })),
    accessibilityLabel: '0 words by part of speech',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('img', { name: '0 words by part of speech' }),
    ).toBeTruthy();
    expect(canvas.getAllByText('0')).toHaveLength(4);
  },
};
