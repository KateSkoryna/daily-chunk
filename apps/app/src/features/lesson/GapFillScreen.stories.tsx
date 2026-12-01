import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { lessonStepNames } from '../../lib/lesson-step-names';
import { SectionContinue } from '../../components/SectionContinue/SectionContinue';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor, WithText } from '../../lib/story-text';
import { gapFills } from '../../mocks/gap-fill';
import { lessonThirteen, stepXpDemo } from '../../mocks/lesson';
import { GapFillScreen, type GapFillScreenProps } from './GapFillScreen';
import { gapFillScreenMeta } from './GapFillScreen.meta';

const rightAnswers = gapFills.map((gapFill) => gapFill.answer);
const oneWrong = rightAnswers.map((answer, index) =>
  index === 2 ? 'von der' : answer,
);

function GapFillDemo({
  choices,
  isChecked,
  onChoose,
  onCheck,
  ...props
}: GapFillScreenProps) {
  const [picks, setPicks] = useState(choices);
  const [checked, setChecked] = useState(isChecked);

  return (
    <View className="min-h-screen">
      <WithText>
        {(t, appLanguage) => (
          <GapFillScreen
            {...props}
            taskNames={lessonStepNames(t, appLanguage, 'de')}
            exercises={gapFills.map(({ hints, ...gapFill }) => ({
              ...gapFill,
              hint: hints[appLanguage],
            }))}
            choices={picks}
            isChecked={checked}
            onChoose={(index, option) => {
              setPicks((current) => {
                const next = [...current];
                next[index] = option;
                return next;
              });
              onChoose(index, option);
            }}
            onCheck={() => {
              setChecked(true);
              onCheck();
            }}
          />
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Screens/GapFill',
  component: GapFillScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(gapFillScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    continueButton: (
      <SectionContinue isReady hasFailed={false} onContinue={fn()} />
    ),
    lessonNumber: lessonThirteen.number,
    xp: stepXpDemo['gap-fill'],
    exercises: [],
    choices: [],
    isChecked: false,
    taskNames: [],
    onTaskSelect: fn(),
    onChoose: fn(),
    onBack: fn(),
    onClose: fn(),
    onCheck: fn(),
  },
  render: (args) => <GapFillDemo {...args} />,
} satisfies Meta<typeof GapFillScreen>;

export default meta;

type Story = StoryObj<typeof GapFillScreen>;

function groupNames(t: ReturnType<typeof textFor>) {
  return gapFills.map((gapFill, index) =>
    t(
      gapFill.kind === 'article'
        ? 'gapFill.pickArticleFor'
        : 'gapFill.pickWordFor',
      { number: index + 1 },
    ),
  );
}

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const check = await canvas.findByRole('button', {
      name: t('gapFill.check'),
    });
    const groups = groupNames(t).map((name) =>
      canvas.getByRole('radiogroup', { name }),
    );

    expect(groups).toHaveLength(6);
    expect(canvas.getAllByTestId('gap-fill-blank')).toHaveLength(6);
    expect(check.getAttribute('aria-disabled')).toBe('true');
    const stepper = canvas.getByRole('toolbar', {
      name: t('lesson.stepLabel', {
        step: '06',
        task: t('lesson.tasks.gap-fill'),
      }),
    });
    expect(within(stepper).getAllByRole('button')[5]).toHaveAttribute(
      'aria-current',
      'step',
    );

    for (const [index, group] of groups.entries()) {
      expect(check.getAttribute('aria-disabled')).toBe('true');
      await userEvent.click(
        within(group).getByRole('radio', { name: oneWrong[index] }),
      );
    }
    expect(args.onChoose).toHaveBeenCalledWith(2, 'von der');
    expect(check.getAttribute('aria-disabled')).not.toBe('true');

    await userEvent.click(check);
    expect(args.onCheck).toHaveBeenCalledTimes(1);
    expect(canvas.getAllByLabelText(t('answer.correct'))).toHaveLength(5);
    expect(canvas.getAllByLabelText(t('answer.wrong'))).toHaveLength(1);

    expect(canvas.queryByRole('button', { name: t('common.next') })).toBeNull();
    await userEvent.click(
      canvas.getByRole('button', { name: t('common.back') }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: t('lesson.quit') }),
    );
    await userEvent.click(
      canvas.getByRole('button', {
        name: t('lesson.goToTask', { task: t('lesson.tasks.answer') }),
      }),
    );
    expect(args.onBack).toHaveBeenCalledTimes(1);
    expect(args.onClose).toHaveBeenCalledTimes(1);
    expect(args.onTaskSelect).toHaveBeenCalledWith(5);
  },
};

export const HintOpen: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const appLanguage = appLanguageOf(globals);
    const thirdHint = gapFills[2]!.hints[appLanguage];
    const fifthHint = gapFills[4]!.hints[appLanguage];
    const thirdLamp = await canvas.findByRole('button', {
      name: t('gapFill.showHint', { number: 3 }),
    });

    expect(canvas.queryByText(thirdHint)).toBeNull();
    for (const number of [1, 2, 3, 4, 5, 6]) {
      expect(
        canvas.getByRole('button', {
          name: t('gapFill.showHint', { number }),
        }),
      ).toBeTruthy();
    }

    await userEvent.click(thirdLamp);
    const card = canvas.getByRole('group', { name: t('gapFill.hint') });
    const blank = canvas.getAllByTestId('gap-fill-blank')[2]!;

    expect(canvas.getByText(thirdHint)).toBeTruthy();
    expect(thirdLamp).toHaveAttribute('aria-expanded', 'true');
    expect(card.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      blank.getBoundingClientRect().top,
    );

    await userEvent.click(
      canvas.getByRole('button', {
        name: t('gapFill.showHint', { number: 5 }),
      }),
    );
    expect(canvas.queryByText(thirdHint)).toBeNull();
    expect(canvas.getByText(fifthHint)).toBeTruthy();
  },
};

export const CheckedWithMistake: Story = {
  args: { choices: oneWrong, isChecked: true },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const blanks = await canvas.findAllByTestId('gap-fill-blank');
    const wrongGroup = canvas.getByRole('radiogroup', {
      name: groupNames(t)[2],
    });

    expect(blanks[2]!.getAttribute('aria-label')).toBe('von der');
    expect(getComputedStyle(blanks[2]!).borderBottomColor).not.toBe(
      getComputedStyle(blanks[0]!).borderBottomColor,
    );
    expect(canvas.getAllByLabelText(t('answer.correct'))).toHaveLength(5);
    expect(canvas.getAllByLabelText(t('answer.wrong'))).toHaveLength(1);
    expect(
      getComputedStyle(within(wrongGroup).getByRole('radio', { name: 'vom' }))
        .borderStyle,
    ).toBe('dashed');
    expect(canvas.queryByText(t('gapFill.check'))).toBeNull();
  },
};

export const NarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvasElement }) => {
    await within(canvasElement).findAllByTestId('gap-fill-blank');

    expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth,
    );
  },
};
