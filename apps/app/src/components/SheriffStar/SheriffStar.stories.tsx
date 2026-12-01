import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { SheriffStar } from './SheriffStar';
import { sheriffStarMeta } from './SheriffStar.meta';

const meta = {
  title: 'Components/SheriffStar',
  component: SheriffStar,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(sheriffStarMeta) } },
    controls: { include: ['filled'] },
  },
  argTypes: {
    filled: {
      control: { type: 'range', min: 0, max: 7, step: 1 },
      description: 'How many sections are finished',
    },
  },
  args: { filled: 4, total: 7, label: '4 / 7' },
  render: (args) => (
    <View className="p-gutter">
      <SheriffStar {...args} label={`${args.filled} / ${args.total}`} />
    </View>
  ),
} satisfies Meta<typeof SheriffStar>;

export default meta;

type Story = StoryObj<typeof SheriffStar>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const star = await within(canvasElement).findByRole('img', {
      name: '4 / 7',
    });

    expect(toRem(star.getBoundingClientRect().width)).toBe(12.5);
    expect(within(canvasElement).getByText('4 / 7')).toBeTruthy();
  },
};

export const Full: Story = {
  args: { filled: 7 },
  play: async ({ canvasElement }) => {
    const star = await within(canvasElement).findByRole('img', {
      name: '7 / 7',
    });

    expect(star.querySelectorAll('svg')).toHaveLength(7);
  },
};
