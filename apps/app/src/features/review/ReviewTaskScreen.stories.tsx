import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor } from '../../lib/story-text';
import { bahnhof } from '../../mocks/words';
import { ReviewGapFillTask } from './ReviewGapFillTask';
import { ReviewTaskScreen } from './ReviewTaskScreen';
import { reviewTaskScreenMeta } from './ReviewTaskScreen.meta';
import { ReviewWordOrderTask } from './ReviewWordOrderTask';

const meta = {
  title: 'Screens/Review task',
  component: ReviewTaskScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(reviewTaskScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    cardNumber: 2,
    cardTotal: 5,
    intervalDays: 7,
    lessonNumber: 9,
    prompt: '',
    result: undefined,
    nextReviewDays: 14,
    isLastCard: false,
    onNext: fn(),
    onQuit: fn(),
    children: null,
  },
  render: (args, { globals }) => {
    const t = textFor(globals);
    return (
      <View className="min-h-screen">
        <ReviewTaskScreen {...args} prompt={t('review.gapPrompt')}>
          <ReviewGapFillTask
            before="Ich warte am "
            after="."
            answer="Bahnhof"
            translation={bahnhof.sentenceTranslations[appLanguageOf(globals)]}
            typed={args.result === 'correct' ? 'Bahnhof' : ''}
            result={args.result}
            onTypedChange={fn()}
            onCheck={fn()}
          />
        </ReviewTaskScreen>
      </View>
    );
  },
} satisfies Meta<typeof ReviewTaskScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText('2 / 5')).toBeTruthy();
    expect(
      canvas.getByRole('heading', { name: t('review.title') }),
    ).toBeTruthy();
    expect(canvas.getByText(t('review.stage', { count: 7 }))).toBeTruthy();
    expect(
      canvas.getByText(t('review.fromLesson', { number: 9 })),
    ).toBeTruthy();
    expect(canvas.getByText(t('review.gapPrompt'))).toBeTruthy();
    expect(
      canvas
        .getByRole('button', { name: t('review.nextCard') })
        .getAttribute('aria-disabled'),
    ).toBe('true');

    await userEvent.click(
      canvas.getByRole('button', { name: t('lesson.quit') }),
    );
    expect(args.onQuit).toHaveBeenCalledTimes(1);
  },
};

export const WordOrder: Story = {
  render: (args, { globals }) => {
    const t = textFor(globals);
    return (
      <View className="min-h-screen">
        <ReviewTaskScreen {...args} prompt={t('review.orderPrompt')}>
          <ReviewWordOrderTask
            translation={bahnhof.sentenceTranslations[appLanguageOf(globals)]}
            placed={[]}
            pool={[
              { id: '0', text: 'Ich' },
              { id: '1', text: 'warte' },
            ]}
            onTilePress={fn()}
          />
        </ReviewTaskScreen>
      </View>
    );
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('review.orderPrompt'))).toBeTruthy();
    expect(canvas.getByRole('button', { name: 'warte' })).toBeTruthy();
  },
};

export const Correct: Story = {
  args: { result: 'correct' },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(t('review.correctNext', { count: 14 })),
    ).toBeTruthy();
    expect(
      canvas.getAllByRole('img', { name: t('answer.correct') }).length,
    ).toBeGreaterThan(0);

    await userEvent.click(
      canvas.getByRole('button', { name: t('review.nextCard') }),
    );

    expect(args.onNext).toHaveBeenCalledTimes(1);
  },
};

export const Wrong: Story = {
  args: { result: 'wrong', nextReviewDays: 1 },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('review.wrong'))).toBeTruthy();
    expect(
      canvas.getAllByRole('img', { name: t('answer.wrong') }).length,
    ).toBeGreaterThan(0);
  },
};

export const Learned: Story = {
  args: { result: 'correct', nextReviewDays: undefined },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);

    expect(
      await within(canvasElement).findByText(t('review.correctLearned')),
    ).toBeTruthy();
  },
};

export const LastCard: Story = {
  args: { cardNumber: 5, isLastCard: true, result: 'correct' },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText('5 / 5')).toBeTruthy();
    expect(
      canvas.getByRole('button', { name: t('review.finish') }),
    ).toBeTruthy();
    expect(
      canvas.queryByRole('button', { name: t('review.nextCard') }),
    ).toBeNull();
  },
};
