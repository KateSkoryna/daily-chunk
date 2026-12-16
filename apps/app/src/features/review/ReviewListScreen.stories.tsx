import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { ReviewListScreen } from './ReviewListScreen';
import { reviewListScreenMeta } from './ReviewListScreen.meta';

const meta = {
  title: 'Screens/Review list',
  component: ReviewListScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(reviewListScreenMeta) } },
  },
  args: {
    dueCount: 5,
    days: [
      { day: '2026-12-13', total: 8, correct: 6 },
      { day: '2026-12-11', total: 3, correct: 3 },
    ],
    onStart: fn(),
  },
  argTypes: {
    dueCount: {
      control: { type: 'number', min: 0 },
      description: 'Words due today; 0 shows the nothing-due line',
    },
    days: { control: false, description: 'Past review days, newest first' },
    onStart: { control: false, description: 'Called by Start' },
  },
  render: (args) => (
    <View className="min-h-screen">
      <ReviewListScreen {...args} />
    </View>
  ),
} satisfies Meta<typeof ReviewListScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: t('review.title') }),
    ).toBeTruthy();
    expect(canvas.getByText(t('review.dueCount', { count: 5 }))).toBeTruthy();
    expect(canvas.getByText(t('review.minutes', { count: 2 }))).toBeTruthy();
    const first = canvas.getByRole('button', {
      name: new RegExp(t('review.finishedLine', { correct: 6, total: 8 })),
    });
    expect(first.getAttribute('aria-expanded')).toBe('false');
    expect(canvas.queryByText(t('review.answers'))).toBeNull();
    await userEvent.click(first);
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(canvas.getByText(t('review.answers'))).toBeTruthy();
    expect(canvas.getByText(t('review.right'))).toBeTruthy();
    expect(canvas.getByText(t('review.missed'))).toBeTruthy();
    expect(canvas.getByText('2')).toBeTruthy();
    expect(
      canvas.getByText(t('review.finishedLine', { correct: 3, total: 3 })),
    ).toBeTruthy();

    await userEvent.click(
      canvas.getByRole('button', { name: t('review.start') }),
    );

    expect(args.onStart).toHaveBeenCalledTimes(1);
  },
};

export const NothingDue: Story = {
  args: { dueCount: 0 },
  parameters: { controls: { include: ['dueCount'] } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('review.nothingDue'))).toBeTruthy();
    expect(
      canvas.queryByRole('button', { name: t('review.start') }),
    ).toBeNull();
    expect(
      canvas.getByText(t('review.finishedLine', { correct: 6, total: 8 })),
    ).toBeTruthy();
  },
};

export const FirstReview: Story = {
  args: { days: [] },
  parameters: { controls: { include: ['dueCount'] } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('review.noPast'))).toBeTruthy();
    expect(canvas.queryByRole('button', { expanded: false })).toBeNull();
    expect(
      canvas.getByRole('button', { name: t('review.start') }),
    ).toBeTruthy();
  },
};
