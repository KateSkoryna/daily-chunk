import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { isDesktopViewport } from '../../lib/browser-rem';
import { displayedWord } from '../../lib/displayed-word';
import { SectionContinue } from '../../components/SectionContinue/SectionContinue';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { lessonStepNames } from '../../lib/lesson-step-names';
import { appLanguageOf, textFor, WithText } from '../../lib/story-text';
import { lessonThirteen, stepXpDemo } from '../../mocks/lesson';
import { demoWords, gleis, verspaetet } from '../../mocks/words';
import {
  FlashcardsScreen,
  type FlashcardsScreenProps,
} from './FlashcardsScreen';
import { flashcardsScreenMeta } from './FlashcardsScreen.meta';

function FlashcardsDemo({
  isFlipped,
  isTipOpen,
  onFlip,
  onTipToggle,
  ...props
}: FlashcardsScreenProps) {
  const [flipped, setFlipped] = useState(isFlipped);
  const [tipOpen, setTipOpen] = useState(isTipOpen);

  return (
    <View className="min-h-screen">
      <WithText>
        {(t, appLanguage) => (
          <FlashcardsScreen
            {...props}
            taskNames={lessonStepNames(t, appLanguage, 'de')}
            nativeLanguage={appLanguage}
            isFlipped={flipped}
            isTipOpen={tipOpen}
            onTipToggle={() => {
              setTipOpen(!tipOpen);
              onTipToggle();
            }}
            onFlip={() => {
              setFlipped(!flipped);
              onFlip();
            }}
          />
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Screens/Flashcards',
  component: FlashcardsScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(flashcardsScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    continueButton: (
      <SectionContinue isReady hasFailed={false} onContinue={fn()} />
    ),
    lessonNumber: lessonThirteen.number,
    xp: stepXpDemo.flashcards,
    word: demoWords[0]!,
    cardNumber: 2,
    cardTotal: demoWords.length,
    isFirstCard: false,
    isFlipped: false,
    isTipOpen: false,
    nativeLanguage: 'en',
    onFlip: fn(),
    onTipToggle: fn(),
    isListening: false,
    onListen: fn(),
    onCardSelect: fn(),
    onPrevious: fn(),
    isLastCard: false,
    onNext: fn(),
    taskNames: [],
    onTaskSelect: fn(),
    onBack: fn(),
    onClose: fn(),
  },
  render: (args) => <FlashcardsDemo {...args} />,
} satisfies Meta<typeof FlashcardsScreen>;

export default meta;

type Story = StoryObj<typeof FlashcardsScreen>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const nativeLanguage = appLanguageOf(globals);
    const canvas = within(canvasElement);
    const { word } = args;
    const front = await canvas.findByTestId('word-card-front');
    const back = canvas.getByTestId('word-card-back');
    const card = canvas.getByRole('button', { name: new RegExp(word.lemma) });

    expect(
      canvas.getByText(t('flashcards.cardCount', { current: 2, total: 4 })),
    ).toBeTruthy();
    expect(within(front).getByText(word.lemma)).toBeTruthy();
    expect(within(front).queryByText(displayedWord(word))).toBeNull();
    const articleBox = within(front).getByText('der').getBoundingClientRect();
    const lemmaBox = within(front)
      .getByText(word.lemma)
      .getBoundingClientRect();
    expect(articleBox.right).toBeLessThanOrEqual(lemmaBox.left);
    expect(Math.abs(articleBox.top - lemmaBox.top)).toBeLessThan(
      lemmaBox.height,
    );
    expect(within(front).getByText(word.forms!)).toBeTruthy();
    expect(
      within(front).getByText(word.translations[nativeLanguage]!),
    ).toBeTruthy();
    expect(back.getAttribute('aria-hidden')).toBe('true');
    expect(card.getBoundingClientRect().height).toBeCloseTo(
      card.getBoundingClientRect().width,
      0,
    );
    const stepper = canvas.getByRole('toolbar', {
      name: t('lesson.stepLabel', {
        step: '01',
        task: t('lesson.tasks.flashcards'),
      }),
    });
    const segments = within(stepper).getAllByRole('button');

    expect(segments).toHaveLength(7);
    expect(segments[0]).toHaveAttribute('aria-current', 'step');
    await userEvent.click(segments[4]!);
    expect(args.onTaskSelect).toHaveBeenCalledWith(5);

    await userEvent.click(card);
    expect(args.onFlip).toHaveBeenCalledTimes(1);
    expect(front.getAttribute('aria-hidden')).toBe('true');
    await waitFor(() => expect(Number(getComputedStyle(back).opacity)).toBe(1));
    expect(within(back).getByText(word.sentence)).toBeTruthy();
    expect(
      within(back).getByText(word.sentenceTranslations[nativeLanguage]!),
    ).toBeTruthy();

    await userEvent.click(
      canvas.getByRole('button', { name: t('common.listen') }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: t('flashcards.previousCard') }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: t('flashcards.nextCard') }),
    );
    expect(
      canvas.queryByRole('button', { name: t('lesson.nextSection') }),
    ).toBeNull();
    await userEvent.click(
      canvas.getByRole('button', { name: t('lesson.quit') }),
    );

    expect(args.onListen).toHaveBeenCalledTimes(1);
    expect(args.onPrevious).toHaveBeenCalledTimes(1);
    expect(args.onNext).toHaveBeenCalledTimes(1);
    expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

export const WordWithoutArticle: Story = {
  args: { word: verspaetet, cardNumber: 1, cardTotal: 1, isFirstCard: true },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const nativeLanguage = appLanguageOf(globals);
    const canvas = within(canvasElement);
    const front = await canvas.findByTestId('word-card-front');
    const tag = within(front).getByText(t('partOfSpeech.short.adjective'));

    expect(getComputedStyle(tag.parentElement!).borderTopStyle).toBe('dashed');
    expect(within(front).getByText('verspätet')).toBeTruthy();
    expect(
      within(front).getByText(args.word.translations[nativeLanguage]!),
    ).toBeTruthy();
    expect(within(front).queryByText(/die |der |das /)).toBeNull();
    expect(
      canvas.getByText(t('flashcards.cardCount', { current: 1, total: 1 })),
    ).toBeTruthy();
  },
};

export const FirstCard: Story = {
  args: { cardNumber: 1, isFirstCard: true },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const previous = await canvas.findByRole('button', {
      name: t('flashcards.previousCard'),
    });

    expect(previous.getAttribute('aria-disabled')).toBe('true');
    expect(getComputedStyle(previous).pointerEvents).toBe('none');
    expect(args.onPrevious).not.toHaveBeenCalled();
    expect(
      canvas.getByRole('button', { name: t('flashcards.nextCard') }),
    ).toBeTruthy();
    expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth,
    );
  },
};

export const LastCard: Story = {
  args: { cardNumber: 4, cardTotal: 4, isLastCard: true },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const next = await canvas.findByRole('button', {
      name: t('flashcards.nextCard'),
    });

    expect(next.getAttribute('aria-disabled')).toBe('true');
    expect(args.onNext).not.toHaveBeenCalled();
    expect(
      canvas.queryByRole('button', { name: t('lesson.nextSection') }),
    ).toBeNull();
  },
};

export const WordWithTip: Story = {
  args: { word: gleis, cardNumber: 4 },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const nativeLanguage = appLanguageOf(globals);
    const canvas = within(canvasElement);
    const lamp = await canvas.findByRole('button', {
      name: t('tip.button', { word: displayedWord(gleis) }),
    });
    const card = canvas.getByTestId('word-card-front').closest('button')!;

    const listenButton = canvas.getByRole('button', {
      name: t('common.listen'),
    });
    const listenTop = listenButton.getBoundingClientRect().top;

    expect(canvas.queryByRole('group', { name: t('tip.card') })).toBeNull();
    expect(lamp.getBoundingClientRect().right).toBeLessThanOrEqual(
      card.getBoundingClientRect().right,
    );
    expect(lamp.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      card.getBoundingClientRect().top,
    );

    await userEvent.click(lamp);
    expect(args.onTipToggle).toHaveBeenCalledTimes(1);
    expect(args.onFlip).not.toHaveBeenCalled();
    const tipCard = await canvas.findByRole('group', { name: t('tip.card') });
    expect(within(tipCard).getByText(gleis.tip![nativeLanguage])).toBeTruthy();
    expect(lamp).toHaveAttribute('aria-expanded', 'true');
    if (isDesktopViewport()) {
      expect(tipCard.getBoundingClientRect().left).toBeGreaterThanOrEqual(
        card.getBoundingClientRect().right,
      );
    } else {
      expect(tipCard.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        lamp.getBoundingClientRect().bottom,
      );
      expect(tipCard.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        card.getBoundingClientRect().bottom,
      );
    }
    expect(listenButton.getBoundingClientRect().top).toBe(listenTop);

    await userEvent.click(lamp);
    expect(canvas.queryByRole('group', { name: t('tip.card') })).toBeNull();
  },
};
