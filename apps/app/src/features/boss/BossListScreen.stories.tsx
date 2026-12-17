import type { BossRound, Lesson } from '@daily-chunk/core';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { BossListScreen } from './BossListScreen';
import { bossListScreenMeta } from './BossListScreen.meta';

const passedWithTwoMistakes: BossRound = {
  id: 'boss-2026-12-13T10:00:00.000Z',
  lessonIds: ['l6', 'l7', 'l8', 'l9', 'l10'],
  passed: true,
  xpEarned: 230,
  finishedAt: '2026-12-13T10:00:00.000Z',
  correctCount: 23,
  mistakes: 2,
  total: 25,
};

const failedRound: BossRound = {
  id: 'boss-2026-12-10T10:00:00.000Z',
  lessonIds: ['l1', 'l2', 'l3', 'l4', 'l5'],
  passed: false,
  xpEarned: 40,
  finishedAt: '2026-12-10T10:00:00.000Z',
  correctCount: 4,
  mistakes: 3,
  total: 25,
};

const roundFromBefore: BossRound = {
  id: 'boss-2026-11-20T10:00:00.000Z',
  lessonIds: ['l1'],
  passed: true,
  xpEarned: 90,
  finishedAt: '2026-11-20T10:00:00.000Z',
};

function finishedLesson(number: number, completedAt: string): Lesson {
  return {
    id: `l${number}`,
    number,
    wordIds: [],
    taskResults: {},
    xpEarned: 100,
    startedAt: null,
    lastOpenedAt: null,
    completedAt,
  };
}

const lessons: Lesson[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) =>
    finishedLesson(number, '2026-12-01T10:00:00.000Z'),
  ),
  ...[11, 12, 13, 14, 15, 16].map((number) =>
    finishedLesson(number, '2026-12-14T10:00:00.000Z'),
  ),
];

const meta = {
  title: 'Screens/Boss list',
  component: BossListScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(bossListScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    rounds: [failedRound, passedWithTwoMistakes],
    lessons,
    onStart: fn(),
    onRepeat: fn(),
  },
  argTypes: {
    rounds: { control: false, description: 'Saved rounds in any order' },
    lessons: {
      control: false,
      description: 'All lessons, for the lesson numbers',
    },
    onStart: {
      control: false,
      description: 'Called with the first lesson id of the round to start',
    },
    onRepeat: {
      control: false,
      description: 'Called with a past round id by Retake',
    },
  },
  render: (args) => (
    <View className="min-h-screen">
      <BossListScreen {...args} />
    </View>
  ),
} satisfies Meta<typeof BossListScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: t('boss.title') }),
    ).toBeTruthy();
    expect(canvas.getByText(t('lessons.notFinished'))).toBeTruthy();
    expect(canvas.getByText(t('lessons.finished'))).toBeTruthy();
    expect(
      canvas.getAllByText(
        t('boss.lessonsOfRound', { count: 5, numbers: '1–5' }),
      ),
    ).toHaveLength(2);
    expect(
      canvas.getByText(
        t('boss.lessonsOfRound', { count: 5, numbers: '11–15' }),
      ),
    ).toBeTruthy();
    expect(canvas.getByText(t('boss.roundNumber', { number: 3 }))).toBeTruthy();
    expect(canvas.getByText(t('boss.roundNumber', { number: 4 }))).toBeTruthy();
    expect(canvas.getByText('1/5')).toBeTruthy();
    expect(canvas.getByText(t('boss.roundNumber', { number: 1 }))).toBeTruthy();
    expect(canvas.getByText(t('boss.roundNumber', { number: 2 }))).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('boss.resultPassed') }),
    ).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('boss.resultFailed') }),
    ).toBeTruthy();
    expect(canvas.getByText(t('lesson.xpEarned', { count: 230 }))).toBeTruthy();
    expect(canvas.getByText(t('lesson.xpEarned', { count: 40 }))).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('boss.lives', { left: 1, total: 3 }) }),
    ).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('boss.lives', { left: 0, total: 3 }) }),
    ).toBeTruthy();
    expect(canvas.queryByRole('button', { expanded: false })).toBeNull();

    const retakes = canvas.getAllByRole('button', { name: t('boss.retake') });
    expect(retakes).toHaveLength(2);
    await userEvent.click(retakes[0]!);
    expect(args.onRepeat).toHaveBeenCalledWith(passedWithTwoMistakes.id);

    const starts = canvas.getAllByRole('button', {
      name: t('boss.startButton'),
    });
    expect(starts).toHaveLength(2);
    await userEvent.click(starts[0]!);
    expect(args.onStart).toHaveBeenCalledWith('l11');
  },
};

export const NotReady: Story = {
  args: { rounds: [], lessons: lessons.slice(0, 2) },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(t('home.bossRound', { count: 3 })),
    ).toBeTruthy();
    expect(canvas.getByText('2/5')).toBeTruthy();
    expect(
      canvas.queryByRole('button', { name: t('boss.startButton') }),
    ).toBeNull();
  },
};

export const FirstRound: Story = {
  args: { rounds: [], lessons: lessons.slice(0, 5) },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('boss.noPast'))).toBeTruthy();
    expect(canvas.getByText(t('boss.roundNumber', { number: 1 }))).toBeTruthy();
    expect(
      canvas.getByRole('button', { name: t('boss.startButton') }),
    ).toBeTruthy();
  },
};

export const RoundFromBefore: Story = {
  args: { rounds: [roundFromBefore] },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('img', { name: t('boss.resultPassed') }),
    ).toBeTruthy();
    expect(canvas.getByText(t('lesson.xpEarned', { count: 90 }))).toBeTruthy();
    expect(canvas.queryByRole('img', { name: /3/ })).toBeNull();
  },
};
