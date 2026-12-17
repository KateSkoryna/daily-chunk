import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { BossResultScreen } from './BossResultScreen';
import { bossResultScreenMeta } from './BossResultScreen.meta';

const meta = {
  title: 'Screens/Boss result',
  component: BossResultScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(bossResultScreenMeta) } },
    controls: { include: ['passed'] },
  },
  args: {
    passed: true,
    correct: 23,
    total: 25,
    xp: 230,
    onRetry: fn(),
    onHome: fn(),
  },
  argTypes: {
    passed: { control: 'boolean', description: 'Whether the round was passed' },
  },
  render: (args) => (
    <View className="min-h-screen">
      <BossResultScreen {...args} />
    </View>
  ),
} satisfies Meta<typeof BossResultScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Passed: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('boss.passed'))).toBeTruthy();
    expect(
      await canvas.findByText(
        t('lesson.xpEarned', { count: 230 }),
        {},
        { timeout: 6000 },
      ),
    ).toBeTruthy();
    expect(await canvas.findByText('+230')).toBeTruthy();
    expect(
      await canvas.findByText(t('boss.score', { correct: 23, total: 25 })),
    ).toBeTruthy();
    expect(canvas.queryByRole('button', { name: t('boss.retry') })).toBeNull();

    await userEvent.click(
      canvas.getByRole('button', { name: t('review.backHome') }),
    );
    expect(args.onHome).toHaveBeenCalledTimes(1);
  },
};

export const Failed: Story = {
  args: { passed: false, correct: 4, total: 25, xp: 40 },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('boss.failed'))).toBeTruthy();
    expect(
      await canvas.findByRole('button', { name: t('boss.retry') }),
    ).toBeTruthy();

    await userEvent.click(
      canvas.getByRole('button', { name: t('boss.retry') }),
    );
    expect(args.onRetry).toHaveBeenCalledTimes(1);
  },
};
