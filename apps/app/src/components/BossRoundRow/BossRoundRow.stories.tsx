import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { BossRoundRow } from './BossRoundRow';
import { bossRoundRowMeta } from './BossRoundRow.meta';

const meta = {
  title: 'Components/BossRoundRow',
  component: BossRoundRow,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(bossRoundRowMeta) } },
    controls: { include: ['passed', 'mistakes', 'xp'] },
  },
  args: {
    passed: true,
    number: 1,
    finishedAt: '2026-12-13T10:00:00.000Z',
    xp: 230,
    mistakes: 2,
    lessonNumbers: [2, 3, 4, 6, 7],
    onStart: fn(),
  },
  argTypes: {
    passed: { control: 'boolean', description: 'Whether the round was passed' },
    mistakes: {
      control: { type: 'number', min: 0, max: 3 },
      description: 'Lives lost in the round',
    },
    xp: { control: { type: 'number', min: 0 }, description: 'XP earned' },
  },
  render: (args) => (
    <View className="max-w-content p-gutter">
      <BossRoundRow {...args} />
    </View>
  ),
} satisfies Meta<typeof BossRoundRow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(t('boss.roundNumber', { number: 1 })),
    ).toBeTruthy();
    expect(canvas.getByText(/13/)).toBeTruthy();
    expect(
      canvas.getByText(
        t('boss.lessonsOfRound', { count: 5, numbers: '2–4, 6–7' }),
      ),
    ).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('boss.resultPassed') }),
    ).toBeTruthy();
    expect(canvas.getByText(t('lesson.xpEarned', { count: 230 }))).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('boss.lives', { left: 1, total: 3 }) }),
    ).toBeTruthy();
    expect(canvas.queryByRole('button', { expanded: false })).toBeNull();

    await userEvent.click(
      canvas.getByRole('button', { name: t('boss.retake') }),
    );
    expect(args.onStart).toHaveBeenCalledTimes(1);
  },
};

export const Failed: Story = {
  args: { passed: false, mistakes: 3, xp: 40 },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('img', { name: t('boss.resultFailed') }),
    ).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('boss.lives', { left: 0, total: 3 }) }),
    ).toBeTruthy();
  },
};

export const SavedBeforeMistakes: Story = {
  args: { mistakes: undefined },
  parameters: { controls: { include: ['passed', 'xp'] } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('img', { name: t('boss.resultPassed') }),
    ).toBeTruthy();
    expect(canvas.queryByRole('img', { name: /3/ })).toBeNull();
  },
};
