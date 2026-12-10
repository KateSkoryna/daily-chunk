import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import {
  ReviewGapFillTask,
  type ReviewGapFillTaskProps,
} from './ReviewGapFillTask';
import { reviewGapFillTaskMeta } from './ReviewGapFillTask.meta';

function GapFillDemo({
  typed,
  result,
  onTypedChange,
  onCheck,
  ...props
}: ReviewGapFillTaskProps) {
  const [text, setText] = useState(typed);
  const [checkedResult, setCheckedResult] = useState(result);

  return (
    <ReviewGapFillTask
      {...props}
      typed={text}
      result={checkedResult}
      onTypedChange={(next) => {
        setText(next);
        onTypedChange(next);
      }}
      onCheck={() => {
        setCheckedResult(text.trim() === props.answer ? 'correct' : 'wrong');
        onCheck();
      }}
    />
  );
}

const meta = {
  title: 'Screens/Review gap fill',
  component: ReviewGapFillTask,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(reviewGapFillTaskMeta) } },
    controls: { include: ['typed', 'result'] },
  },
  args: {
    before: 'Ich warte am ',
    after: '.',
    answer: 'Bahnhof',
    translation: 'I am waiting at the station.',
    typed: '',
    result: undefined,
    onTypedChange: fn(),
    onCheck: fn(),
  },
  argTypes: {
    typed: { control: 'text', description: 'What the person has typed.' },
    result: {
      control: 'select',
      options: [undefined, 'correct', 'wrong'],
      description: 'Missing before the check; correct or wrong after it.',
    },
  },
  render: (args) => <GapFillDemo {...args} />,
} satisfies Meta<typeof ReviewGapFillTask>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const field = await canvas.findByRole('textbox', {
      name: t('review.fieldLabel'),
    });
    const check = canvas.getByRole('button', { name: t('review.check') });

    expect(check.getAttribute('aria-disabled')).toBe('true');

    await userEvent.type(field, 'Bahnhof');
    expect(check.getAttribute('aria-disabled')).not.toBe('true');
    await userEvent.click(check);

    expect(args.onCheck).toHaveBeenCalledTimes(1);
    expect(
      canvas.queryByRole('button', { name: t('review.check') }),
    ).toBeNull();
    expect(
      canvas.queryByText(t('review.rightAnswer', { word: 'Bahnhof' })),
    ).toBeNull();
  },
};

export const Correct: Story = {
  args: { typed: 'Bahnhof', result: 'correct' },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('textbox', { name: t('review.fieldLabel') }),
    ).toHaveValue('Bahnhof');
    expect(
      canvas.queryByRole('button', { name: t('review.check') }),
    ).toBeNull();
    expect(
      canvas.queryByText(t('review.rightAnswer', { word: 'Bahnhof' })),
    ).toBeNull();
  },
};

export const Wrong: Story = {
  args: { typed: 'Bahnhoff', result: 'wrong' },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(t('review.rightAnswer', { word: 'Bahnhof' })),
    ).toBeTruthy();
    expect(
      canvas.getByRole('textbox', { name: t('review.fieldLabel') }),
    ).toHaveValue('Bahnhoff');
  },
};
