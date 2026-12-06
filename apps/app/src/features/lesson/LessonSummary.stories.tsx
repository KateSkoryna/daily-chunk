import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { demoWords } from '../../mocks/words';
import { LessonSummary } from './LessonSummary';
import { lessonSummaryMeta } from './LessonSummary.meta';

const meta = {
  title: 'Screens/LessonSummary',
  component: LessonSummary,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(lessonSummaryMeta) } },
  },
  argTypes: {
    streakDays: {
      control: 'number',
      description: 'The streak in days after this lesson',
    },
    accuracyPercent: {
      control: 'number',
      description: 'The share of right answers; empty hides the tile',
    },
    reviewWords: {
      control: 'object',
      description: 'The words added to review',
    },
  },
  args: {
    streakDays: 13,
    accuracyPercent: 88,
    reviewWords: demoWords,
  },
} satisfies Meta<typeof LessonSummary>;

export default meta;

type Story = StoryObj<typeof LessonSummary>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const list = await canvas.findByRole('list');

    expect(canvas.getByText(String(args.streakDays))).toBeTruthy();
    expect(canvas.getByText(t('stats.dayStreak'))).toBeTruthy();
    expect(canvas.getByText(`${args.accuracyPercent}%`)).toBeTruthy();
    expect(canvas.getByText(t('stats.accuracy'))).toBeTruthy();
    expect(canvas.getByText(t('tutor.says'))).toBeTruthy();
    expect(
      canvas.getByText(t('done.chunkLine', { count: args.reviewWords.length })),
    ).toBeTruthy();
    expect(within(list).getAllByRole('listitem')).toHaveLength(
      args.reviewWords.length,
    );
    expect(canvas.getAllByText(t('done.tomorrow'))).toHaveLength(
      args.reviewWords.length,
    );
  },
};

export const WithoutAccuracy: Story = {
  args: { accuracyPercent: undefined },
  parameters: { controls: { include: ['streakDays', 'reviewWords'] } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await canvas.findByText(t('stats.dayStreak'));
    expect(canvas.queryByText(t('stats.accuracy'))).toBeNull();
  },
};

export const WithoutNewWords: Story = {
  args: { reviewWords: [] },
  parameters: { controls: { include: ['streakDays', 'accuracyPercent'] } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await canvas.findByText(t('stats.dayStreak'));
    expect(canvas.queryByText(t('tutor.says'))).toBeNull();
    expect(canvas.queryByRole('list')).toBeNull();
    expect(canvas.queryByText(t('done.addedToReview'))).toBeNull();
  },
};
