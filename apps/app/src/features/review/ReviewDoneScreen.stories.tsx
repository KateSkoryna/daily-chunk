import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor } from '../../lib/story-text';
import { bahnhof, fahrkarte, gleis } from '../../mocks/words';
import { ReviewDoneScreen } from './ReviewDoneScreen';
import { reviewDoneScreenMeta } from './ReviewDoneScreen.meta';

const meta = {
  title: 'Screens/Review done',
  component: ReviewDoneScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(reviewDoneScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    results: [
      { word: bahnhof, wasCorrect: true },
      { word: fahrkarte, wasCorrect: false },
      { word: gleis, wasCorrect: true },
    ],
    nativeLanguage: 'en',
    onHome: fn(),
  },
  render: (args, { globals }) => (
    <View className="min-h-screen">
      <ReviewDoneScreen {...args} nativeLanguage={appLanguageOf(globals)} />
    </View>
  ),
} satisfies Meta<typeof ReviewDoneScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const language = appLanguageOf(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: t('review.doneTitle') }),
    ).toBeTruthy();
    expect(
      canvas.getByText(t('review.score', { correct: 2, total: 3 })),
    ).toBeTruthy();
    expect(
      canvas.getByRole('heading', { name: t('review.gotIt') }),
    ).toBeTruthy();
    expect(
      canvas.getByRole('heading', { name: t('review.notYet') }),
    ).toBeTruthy();
    expect(canvas.getByText(bahnhof.translations[language])).toBeTruthy();
    expect(canvas.getByText(fahrkarte.translations[language])).toBeTruthy();
    expect(
      canvas.getAllByRole('img', { name: t('answer.correct') }),
    ).toHaveLength(2);
    expect(
      canvas.getAllByRole('img', { name: t('answer.wrong') }),
    ).toHaveLength(1);

    await userEvent.click(
      canvas.getByRole('button', { name: t('review.backHome') }),
    );

    expect(args.onHome).toHaveBeenCalledTimes(1);
  },
};

export const AllRight: Story = {
  args: {
    results: [
      { word: bahnhof, wasCorrect: true },
      { word: gleis, wasCorrect: true },
    ],
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: t('review.gotIt') }),
    ).toBeTruthy();
    expect(
      canvas.queryByRole('heading', { name: t('review.notYet') }),
    ).toBeNull();
    expect(canvas.getByText(t('review.finishedAllRight'))).toBeTruthy();
    expect(canvas.queryByText(t('review.finishedSomeMissed'))).toBeNull();
  },
};

export const AllWrong: Story = {
  args: { results: [{ word: fahrkarte, wasCorrect: false }] },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: t('review.notYet') }),
    ).toBeTruthy();
    expect(
      canvas.queryByRole('heading', { name: t('review.gotIt') }),
    ).toBeNull();
    expect(canvas.getByText(t('review.finishedSomeMissed'))).toBeTruthy();
    expect(canvas.queryByText(t('review.finishedAllRight'))).toBeNull();
  },
};
