import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { BossRoundProgress } from './BossRoundProgress';
import { bossRoundProgressMeta } from './BossRoundProgress.meta';

const meta = {
  title: 'Components/BossRoundProgress',
  component: BossRoundProgress,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: { component: metaToMarkdown(bossRoundProgressMeta) },
    },
    controls: { include: ['lessonsDone'] },
  },
  args: {
    lessonsDone: 3,
    lessonsTotal: 5,
    onOpen: fn(),
    onStart: fn(),
  },
  argTypes: {
    lessonsDone: {
      control: { type: 'number', min: 0, max: 5 },
      description: 'Finished lessons; at the total the Start link appears',
    },
  },
  render: (args) => (
    <View className="max-w-content p-gutter">
      <BossRoundProgress {...args} />
    </View>
  ),
} satisfies Meta<typeof BossRoundProgress>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    const bar = await canvas.findByRole('button', {
      name: new RegExp(t('home.bossRound', { count: 2 })),
    });
    expect(canvas.getByText('3/5')).toBeTruthy();
    expect(canvas.queryByRole('link', { name: t('boss.start') })).toBeNull();

    await userEvent.click(bar);
    expect(args.onOpen).toHaveBeenCalledTimes(1);
  },
};

export const Ready: Story = {
  args: { lessonsDone: 5 },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('home.bossRoundReady'))).toBeTruthy();
    await userEvent.click(canvas.getByRole('link', { name: t('boss.start') }));
    expect(args.onStart).toHaveBeenCalledTimes(1);
  },
};

export const OnTheBossPage: Story = {
  args: { onOpen: undefined, lessonsDone: 1 },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(t('home.bossRound', { count: 4 })),
    ).toBeTruthy();
    expect(canvas.queryByRole('button')).toBeNull();
  },
};
