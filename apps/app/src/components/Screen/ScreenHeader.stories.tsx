import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { Text } from '../ui/text';
import { ScreenHeader } from './ScreenHeader';
import { screenHeaderMeta } from './ScreenHeader.meta';

const meta = {
  title: 'Primitives/ScreenHeader',
  component: ScreenHeader,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(screenHeaderMeta) } },
    controls: { disable: true },
  },
  args: { children: <Text variant="label">Daily Chunk</Text> },
} satisfies Meta<typeof ScreenHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const text = await within(canvasElement).findByText('Daily Chunk');

    expect(text.getBoundingClientRect().left).toBeGreaterThan(0);
  },
};
