import { firstTranslationDifference } from '@daily-chunk/core';
import { getTargetLanguagePack } from '@daily-chunk/languages';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { lessonStepNames } from '../../lib/lesson-step-names';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor, WithText } from '../../lib/story-text';
import { lessonThirteen, stepXpDemo } from '../../mocks/lesson';
import { translateAttempt, translateSentences } from '../../mocks/lesson-tasks';
import { bahnhof, verspaetet } from '../../mocks/words';
import {
  TranslateScreen,
  type TranslateFeedback,
  type TranslateScreenProps,
} from './TranslateScreen';
import { translateScreenMeta } from './TranslateScreen.meta';

const firstSentence = translateSentences[0]!;
const { typingAlternatives } = getTargetLanguagePack('de');
const missingWordAttempt = 'Mein Zug ist verspätet, ich warte am';

function feedbackFor(
  answer: string,
  appLanguage: 'ru' | 'en',
): TranslateFeedback {
  const difference = firstTranslationDifference(
    answer,
    firstSentence.answer,
    typingAlternatives,
  );
  return difference
    ? {
        status: 'almost',
        ...difference,
        corrected: firstSentence.answer,
        explanation: firstSentence.explanation[appLanguage],
      }
    : { status: 'correct' };
}

const almostFeedback = feedbackFor(translateAttempt, 'en');
const missingWordFeedback = feedbackFor(missingWordAttempt, 'en');

function TranslateDemo({
  answer,
  feedback,
  isLast,
  isSentenceChecked,
  areAllSentencesChecked,
  onAnswerChange,
  onCheck,
  ...props
}: TranslateScreenProps) {
  const [text, setText] = useState(answer);
  const [isShowingResult, setIsShowingResult] = useState(feedback !== null);
  const [wasChecked, setWasChecked] = useState(isSentenceChecked);

  return (
    <View className="min-h-screen">
      <WithText>
        {(t, appLanguage) => (
          <TranslateScreen
            {...props}
            taskNames={lessonStepNames(t, appLanguage, 'de')}
            nativeLanguage={appLanguage}
            prompt={firstSentence.prompt[appLanguage]}
            isLast={isLast}
            isSentenceChecked={wasChecked}
            areAllSentencesChecked={
              areAllSentencesChecked || (isLast && wasChecked)
            }
            answer={text}
            feedback={isShowingResult ? feedbackFor(text, appLanguage) : null}
            onAnswerChange={(next) => {
              setText(next);
              setIsShowingResult(false);
              onAnswerChange(next);
            }}
            onCheck={() => {
              setIsShowingResult(true);
              setWasChecked(true);
              onCheck();
            }}
          />
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Screens/Translate',
  component: TranslateScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(translateScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    lessonNumber: lessonThirteen.number,
    xp: stepXpDemo.translate,
    nativeLanguage: 'en',
    targetLanguage: 'de',
    prompt: firstSentence.prompt.en,
    sentenceNumber: 1,
    sentenceCount: translateSentences.length,
    isLast: false,
    isSentenceChecked: false,
    areAllSentencesChecked: false,
    wordsToUse: [bahnhof, verspaetet],
    answer: '',
    feedback: null,
    isChecking: false,
    hasCheckFailed: false,
    taskNames: [],
    onTaskSelect: fn(),
    onAnswerChange: fn(),
    onBack: fn(),
    onClose: fn(),
    onCheck: fn(),
    onNextSentence: fn(),
    onFinish: fn(),
  },
  render: (args) => <TranslateDemo {...args} />,
} satisfies Meta<typeof TranslateScreen>;

export default meta;

type Story = StoryObj<typeof TranslateScreen>;

function isDisabled(button: HTMLElement) {
  return button.getAttribute('aria-disabled') === 'true';
}

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const appLanguage = appLanguageOf(globals);
    const canvas = within(canvasElement);
    const check = await canvas.findByRole('button', {
      name: t('translate.check'),
    });
    const nextSentence = canvas.getByRole('button', {
      name: t('translate.nextSentence'),
    });
    const finish = canvas.getByRole('button', { name: t('lesson.finish') });
    const field = canvas.getByLabelText(t('translate.answerLabel'));
    const almost = t('translate.verdict.almost');

    expect(isDisabled(check)).toBe(true);
    expect(isDisabled(nextSentence)).toBe(true);
    expect(isDisabled(finish)).toBe(true);
    expect(
      canvas.getByText(t('translate.sentence', { current: 1, total: 3 })),
    ).toBeTruthy();
    expect(canvas.getByText(firstSentence.prompt[appLanguage])).toBeTruthy();
    expect(canvas.getByText(t('translate.use'))).toBeTruthy();
    expect(canvas.getByText('Bahnhof')).toBeTruthy();
    expect(canvas.getByText('verspätet')).toBeTruthy();
    expect(
      check.getBoundingClientRect().top - field.getBoundingClientRect().bottom,
    ).toBeLessThan(48);
    expect(check.getBoundingClientRect().bottom).toBeLessThan(
      finish.getBoundingClientRect().top,
    );
    const stepper = canvas.getByRole('toolbar', {
      name: t('lesson.stepLabel', {
        step: '07',
        task: t('lesson.tasks.translate', {
          from: appLanguage.toUpperCase(),
          to: 'DE',
        }),
      }),
    });
    expect(within(stepper).getAllByRole('button')[6]).toHaveAttribute(
      'aria-current',
      'step',
    );

    await userEvent.type(field, translateAttempt);
    expect(args.onAnswerChange).toHaveBeenLastCalledWith(translateAttempt);
    expect(isDisabled(check)).toBe(false);

    await userEvent.click(check);
    expect(args.onCheck).toHaveBeenCalledTimes(1);
    expect(await canvas.findByText(almost)).toBeTruthy();
    expect(
      canvas.getByText(firstSentence.explanation[appLanguage]),
    ).toBeTruthy();
    expect(isDisabled(check)).toBe(true);
    expect(isDisabled(nextSentence)).toBe(false);
    expect(isDisabled(finish)).toBe(true);

    await userEvent.type(field, ' ');
    expect(canvas.queryByText(almost)).toBeNull();
    expect(isDisabled(check)).toBe(false);

    await userEvent.click(nextSentence);
    await userEvent.click(
      canvas.getByRole('button', { name: t('common.back') }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: t('lesson.quit') }),
    );
    await userEvent.click(
      canvas.getByRole('button', {
        name: t('lesson.goToTask', { task: t('lesson.tasks.gap-fill') }),
      }),
    );
    expect(args.onNextSentence).toHaveBeenCalledTimes(1);
    expect(args.onBack).toHaveBeenCalledTimes(1);
    expect(args.onClose).toHaveBeenCalledTimes(1);
    expect(args.onTaskSelect).toHaveBeenCalledWith(6);
    expect(args.onFinish).not.toHaveBeenCalled();
  },
};

export const AlmostRight: Story = {
  args: {
    answer: translateAttempt,
    feedback: almostFeedback,
    isSentenceChecked: true,
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const appLanguage = appLanguageOf(globals);
    const canvas = within(canvasElement);
    const box = await canvas.findByRole('status');
    const fixed = canvas.getByLabelText(
      t('translate.correctionLabel', {
        sentence: firstSentence.answer,
        wrong: 'in',
        right: 'am',
      }),
    );
    const wrong = within(fixed).getByText('in');
    const right = within(fixed).getByText('am');

    expect(within(box).getByText(t('translate.verdict.almost'))).toBeTruthy();
    expect(
      within(box).getByText(firstSentence.explanation[appLanguage]),
    ).toBeTruthy();
    expect(getComputedStyle(wrong).textDecorationLine).toBe('line-through');
    expect(getComputedStyle(right).textDecorationLine).toBe('underline');
    expect(getComputedStyle(wrong).color).not.toBe(
      getComputedStyle(right).color,
    );
    expect(fixed.textContent).toContain('Mein Zug ist verspätet, ich warte');
    const nextSentence = canvas.getByRole('button', {
      name: t('translate.nextSentence'),
    });
    expect(isDisabled(nextSentence)).toBe(false);
  },
};

export const MissingWord: Story = {
  args: {
    answer: missingWordAttempt,
    feedback: missingWordFeedback,
    isSentenceChecked: true,
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const box = await canvas.findByRole('status');

    expect(
      within(box).getByText(
        t('translate.rightAnswer', { sentence: firstSentence.answer }),
      ),
    ).toBeTruthy();
    expect(within(box).getByText(t('translate.verdict.almost'))).toBeTruthy();
  },
};

export const RightAnswer: Story = {
  args: {
    answer: firstSentence.answer,
    feedback: { status: 'correct' },
    isSentenceChecked: true,
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const box = await canvas.findByRole('status');

    expect(within(box).getByText(t('translate.verdict.correct'))).toBeTruthy();
    expect(within(box).getByText(firstSentence.answer)).toBeTruthy();
  },
};

export const LastSentence: Story = {
  args: { sentenceNumber: 3, isLast: true },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const field = await canvas.findByLabelText(t('translate.answerLabel'));
    const finish = canvas.getByRole('button', { name: t('lesson.finish') });

    expect(
      canvas.getByText(t('translate.sentence', { current: 3, total: 3 })),
    ).toBeTruthy();
    expect(
      canvas.queryByRole('button', { name: t('translate.nextSentence') }),
    ).toBeNull();
    expect(isDisabled(finish)).toBe(true);

    await userEvent.type(field, firstSentence.answer);
    await userEvent.click(
      canvas.getByRole('button', { name: t('translate.check') }),
    );
    expect(isDisabled(finish)).toBe(false);
    await userEvent.click(finish);
    expect(args.onFinish).toHaveBeenCalledTimes(1);
  },
};

export const Checking: Story = {
  args: { answer: translateAttempt, isChecking: true },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const check = await within(canvasElement).findByRole('button', {
      name: t('translate.check'),
    });

    expect(isDisabled(check)).toBe(true);
  },
};

export const CheckFailed: Story = {
  args: { answer: translateAttempt, hasCheckFailed: true },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('lesson.somethingFailed'))).toBeTruthy();
    expect(
      isDisabled(canvas.getByRole('button', { name: t('translate.check') })),
    ).toBe(false);
  },
};

export const WithoutWordsToUse: Story = {
  args: { wordsToUse: [] },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    await canvas.findByRole('button', { name: t('translate.check') });

    expect(canvas.queryByText(t('translate.use'))).toBeNull();
  },
};

export const NarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  args: {
    answer: translateAttempt,
    feedback: almostFeedback,
    isSentenceChecked: true,
  },
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole('status');

    expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth,
    );
  },
};
