import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { demoWords } from '../../mocks/words';
import { SectionDoneScreen } from './SectionDoneScreen';
import { sectionDoneScreenMeta } from './SectionDoneScreen.meta';

const meta = {
  title: 'Screens/SectionDone',
  component: SectionDoneScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(sectionDoneScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    lessonNumber: 13,
    stepLabel: '',
    sectionXp: 20,
    sectionsXp: 40,
    finishedCount: 2,
    sectionCount: 7,
    onBack: fn(),
    onQuit: fn(),
    onNext: fn(),
  },
  render: (args) => (
    <View className="min-h-screen">
      <WithText>
        {(t) => (
          <SectionDoneScreen
            {...args}
            stepLabel={t('lesson.stepLabel', {
              step: '02',
              task: t('lesson.tasks.crossword'),
            })}
          />
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof SectionDoneScreen>;

export default meta;

type Story = StoryObj<typeof SectionDoneScreen>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await canvas.findByRole('img', {
      name: t('sectionDone.badge', { count: 1, total: 7 }),
    });
    await userEvent.click(
      canvas.getByRole('button', { name: t('sectionDone.drop') }),
    );
    await canvas.findByRole('img', {
      name: t('sectionDone.badge', { count: 2, total: 7 }),
    });
    await waitFor(
      () => {
        expect(
          canvas.getByText(t('lesson.xpEarned', { count: 20 })),
        ).toBeTruthy();
      },
      { timeout: 3000 },
    );

    expect(canvas.queryByText(t('lesson.xpEarned', { count: 40 }))).toBeNull();
    await userEvent.click(
      canvas.getByRole('button', { name: t('lesson.quit') }),
    );
    expect(args.onQuit).toHaveBeenCalledTimes(1);
    await userEvent.click(
      canvas.getByRole('button', { name: t('common.back') }),
    );
    expect(args.onBack).toHaveBeenCalledTimes(1);

    await userEvent.click(
      canvas.getByRole('button', { name: t('lesson.nextSection') }),
    );
    expect(args.onNext).toHaveBeenCalledTimes(1);
  },
};

export const LessonEnd: Story = {
  args: {
    sectionsXp: 140,
    finishedCount: 7,
    lessonEnd: {
      lessonBonus: 100,
      streakBonus: 60,
      streakDays: 7,
      accuracyPercent: 88,
      reviewWords: demoWords,
    },
  },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await canvas.findByText(t('sectionDone.lesson'), {}, { timeout: 8000 });
    await waitFor(
      () =>
        expect(
          canvas.getAllByText(t('lesson.xpEarned', { count: 300 })),
        ).toHaveLength(1),
      { timeout: 6000 },
    );
    expect(canvas.queryByRole('button', { name: t('lesson.quit') })).toBeNull();
    expect(canvas.getByText(t('sectionDone.streak', { days: 7 }))).toBeTruthy();
    expect(await canvas.findByText('88%')).toBeTruthy();
    expect(canvas.getByText(t('stats.dayStreak'))).toBeTruthy();
    expect(canvas.getByText(t('done.addedToReview'))).toBeTruthy();
    expect(canvas.getAllByRole('listitem')).toHaveLength(demoWords.length);
    expect(
      canvas.getByRole('img', { name: t('sectionDone.badgeEarned') }),
    ).toBeTruthy();

    await userEvent.click(
      canvas.getByRole('button', { name: t('done.backToBase') }),
    );
    expect(args.onNext).toHaveBeenCalledTimes(1);
  },
};
