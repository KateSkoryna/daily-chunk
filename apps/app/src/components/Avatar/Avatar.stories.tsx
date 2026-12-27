import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { Avatar } from './Avatar';
import { avatarMeta } from './Avatar.meta';

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(avatarMeta) } },
    controls: { include: ['initial', 'size'] },
  },
  args: { initial: 'K', size: 'default' },
  argTypes: {
    initial: { control: 'text', description: 'One letter.' },
    size: {
      control: 'select',
      options: ['default', 'small'],
      description: 'default for the account card, small for the menu.',
    },
  },
  render: (args) => (
    <View className="items-start p-gutter">
      <Avatar {...args} />
    </View>
  ),
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    expect(
      await within(canvasElement).findByText(args.initial, {
        ignore: 'script',
      }),
    ).toBeTruthy();
  },
};

export const Small: Story = {
  args: { size: 'small' },
  play: async ({ canvasElement, args }) => {
    expect(await within(canvasElement).findByText(args.initial)).toBeTruthy();
  },
};
