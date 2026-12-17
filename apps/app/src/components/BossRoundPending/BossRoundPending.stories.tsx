import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { BossRoundPending } from './BossRoundPending';
import { bossRoundPendingMeta } from './BossRoundPending.meta';

const meta = {
  title: 'Components/BossRoundPending',
  component: BossRoundPending,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: { component: metaToMarkdown(bossRoundPendingMeta) },
    },
    controls: { include: ['number'] },
  },
  args: { number: 3, lessonNumbers: [11, 12, 13, 14, 15], onStart: fn() },
  argTypes: {
    number: {
      control: { type: 'number', min: 1 },
      description: 'The round number',
    },
  },
  render: (args) => (
    <View className="max-w-content p-gutter">
      <BossRoundPending {...args} />
    </View>
  ),
} satisfies Meta<typeof BossRoundPending>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(t('boss.roundNumber', { number: 3 })),
    ).toBeTruthy();
    expect(
      canvas.getByText(
        t('boss.lessonsOfRound', { count: 5, numbers: '11–15' }),
      ),
    ).toBeTruthy();

    await userEvent.click(
      canvas.getByRole('button', { name: t('boss.startButton') }),
    );
    expect(args.onStart).toHaveBeenCalledTimes(1);
  },
};
