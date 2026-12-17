import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { RingingBell } from './RingingBell';
import { ringingBellMeta } from './RingingBell.meta';

const meta = {
  title: 'Components/RingingBell',
  component: RingingBell,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(ringingBellMeta) } },
    controls: { disable: true },
  },
  render: () => (
    <View className="p-gutter">
      <RingingBell />
    </View>
  ),
} satisfies Meta<typeof RingingBell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(await canvas.findByTestId('ringing-bell')).toBeTruthy();
    expect(canvas.queryByRole('img')).toBeNull();
  },
};
