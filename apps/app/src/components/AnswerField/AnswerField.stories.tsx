import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { AnswerField, type AnswerFieldProps } from './AnswerField';
import { answerFieldMeta } from './AnswerField.meta';

function AnswerFieldDemo({ value, onChangeText, ...props }: AnswerFieldProps) {
  const [text, setText] = useState(value);

  return (
    <WithText>
      {(t) => (
        <AnswerField
          {...props}
          accessibilityLabel={t('review.fieldLabel')}
          value={text}
          onChangeText={(next) => {
            setText(next);
            onChangeText(next);
          }}
        />
      )}
    </WithText>
  );
}

const meta = {
  title: 'Components/AnswerField',
  component: AnswerField,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(answerFieldMeta) } },
    controls: { include: ['value', 'status'] },
  },
  args: {
    value: '',
    status: 'open',
    accessibilityLabel: '',
    onChangeText: fn(),
    onSubmit: fn(),
  },
  argTypes: {
    value: { control: 'text', description: 'The typed text.' },
    status: {
      control: 'select',
      options: ['open', 'correct', 'wrong'],
      description: 'Open while typing; correct or wrong once checked.',
    },
  },
  render: (args) => <AnswerFieldDemo {...args} />,
} satisfies Meta<typeof AnswerField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const field = await within(canvasElement).findByRole('textbox', {
      name: t('review.fieldLabel'),
    });

    await userEvent.type(field, 'Bahnhof{enter}');

    expect(field).toHaveValue('Bahnhof');
    expect(args.onChangeText).toHaveBeenLastCalledWith('Bahnhof');
    expect(args.onSubmit).toHaveBeenCalledTimes(1);
  },
};

export const Correct: Story = {
  args: { value: 'Bahnhof', status: 'correct' },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const field = await within(canvasElement).findByRole('textbox', {
      name: t('review.fieldLabel'),
    });

    expect(field).toHaveValue('Bahnhof');
    expect(field).toHaveAttribute('readonly');
  },
};

export const Wrong: Story = {
  args: { value: 'Bahnhoff', status: 'wrong' },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const field = await within(canvasElement).findByRole('textbox', {
      name: t('review.fieldLabel'),
    });

    expect(field).toHaveValue('Bahnhoff');
    expect(field).toHaveAttribute('readonly');
  },
};
