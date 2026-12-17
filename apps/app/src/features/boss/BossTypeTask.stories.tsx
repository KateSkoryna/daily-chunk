import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor } from '../../lib/story-text';
import { bahnhof } from '../../mocks/words';
import { BossTypeTask, type BossTypeTaskProps } from './BossTypeTask';
import { bossTypeTaskMeta } from './BossTypeTask.meta';

function TypeDemo({ typed, onTypedChange, ...props }: BossTypeTaskProps) {
  const [text, setText] = useState(typed);
  return (
    <BossTypeTask
      {...props}
      typed={text}
      onTypedChange={(next) => {
        setText(next);
        onTypedChange(next);
      }}
    />
  );
}

const meta = {
  title: 'Screens/Boss type it',
  component: BossTypeTask,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(bossTypeTaskMeta) } },
    controls: { include: ['typed', 'status'] },
  },
  args: {
    translation: '',
    typed: '',
    status: undefined,
    onTypedChange: fn(),
    onSubmit: fn(),
  },
  argTypes: {
    typed: { control: 'text', description: 'The text in the field' },
    status: {
      control: 'inline-radio',
      options: [undefined, 'correct', 'wrong'],
      description: 'Missing while typing; the result after the answer',
    },
  },
  render: (args, { globals }) => (
    <TypeDemo
      {...args}
      translation={bahnhof.translations[appLanguageOf(globals)] ?? ''}
    />
  ),
} satisfies Meta<typeof BossTypeTask>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('boss.typePrompt'))).toBeTruthy();
    expect(
      canvas.getByText(bahnhof.translations[appLanguageOf(globals)] ?? ''),
    ).toBeTruthy();

    const field = canvas.getByLabelText(t('boss.typeField'));
    await userEvent.type(field, 'der Bahnhof');
    expect((field as HTMLInputElement).value).toBe('der Bahnhof');
    expect(args.onTypedChange).toHaveBeenCalled();
  },
};

export const Correct: Story = {
  args: { typed: 'der Bahnhof', status: 'correct' },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const field = await within(canvasElement).findByLabelText(
      t('boss.typeField'),
    );

    expect((field as HTMLInputElement).value).toBe('der Bahnhof');
    expect((field as HTMLInputElement).readOnly).toBe(true);
  },
};

export const Wrong: Story = {
  args: { typed: 'die Bahnhof', status: 'wrong' },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const field = await within(canvasElement).findByLabelText(
      t('boss.typeField'),
    );

    expect((field as HTMLInputElement).value).toBe('die Bahnhof');
    expect((field as HTMLInputElement).readOnly).toBe(true);
  },
};
