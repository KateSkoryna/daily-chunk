import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { BossLoadFailedScreen } from './BossLoadFailedScreen';
import { bossLoadFailedScreenMeta } from './BossLoadFailedScreen.meta';

const meta = {
  title: 'Screens/Boss load failed',
  component: BossLoadFailedScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: { component: metaToMarkdown(bossLoadFailedScreenMeta) },
    },
    controls: { disable: true },
  },
  args: { onRetry: fn(), onHome: fn() },
  render: (args) => (
    <View className="min-h-screen">
      <BossLoadFailedScreen {...args} />
    </View>
  ),
} satisfies Meta<typeof BossLoadFailedScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const LoadFailed: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByRole('alert')).toBeTruthy();
    expect(canvas.getByText(t('boss.loadFailed'))).toBeTruthy();

    await userEvent.click(
      canvas.getByRole('button', { name: t('boss.retry') }),
    );
    expect(args.onRetry).toHaveBeenCalledTimes(1);
    await userEvent.click(
      canvas.getByRole('button', { name: t('review.backHome') }),
    );
    expect(args.onHome).toHaveBeenCalledTimes(1);
  },
};
