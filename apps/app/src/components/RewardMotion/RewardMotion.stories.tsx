import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Text } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { FallIn, Reward } from './RewardMotion';
import { rewardMotionMeta } from './RewardMotion.meta';

const meta = {
  title: 'Components/RewardMotion',
  component: Reward,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(rewardMotionMeta) } },
    controls: { include: ['xp', 'isMotionReduced'] },
  },
  args: {
    title: 'Boss round',
    xp: 90,
    isMotionReduced: false,
    countDelay: 0,
  },
  argTypes: {
    xp: {
      control: { type: 'number', min: 0, max: 500 },
      description: 'The XP to count up to',
    },
    isMotionReduced: {
      control: 'boolean',
      description: 'True shows the final number at once',
    },
  },
} satisfies Meta<typeof Reward>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: 'Boss round' }),
    ).toBeTruthy();
    expect(
      await canvas.findByText(
        t('lesson.xpEarned', { count: 90 }),
        {},
        { timeout: 3000 },
      ),
    ).toBeTruthy();
  },
};

export const ReducedMotion: Story = {
  args: { isMotionReduced: true },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);

    expect(
      await within(canvasElement).findByText(
        t('lesson.xpEarned', { count: 90 }),
      ),
    ).toBeTruthy();
  },
};

export const FallingRow: Story = {
  render: () => (
    <FallIn delay={200} isMotionReduced={false}>
      <Text>Row</Text>
    </FallIn>
  ),
  play: async ({ canvasElement }) => {
    expect(await within(canvasElement).findByText('Row')).toBeTruthy();
  },
};
