import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor } from '../../lib/story-text';
import { bahnhof } from '../../mocks/words';
import { BossPickTask, type BossPickTaskProps } from './BossPickTask';
import { bossPickTaskMeta } from './BossPickTask.meta';

function PickDemo({ value, onSelect, ...props }: BossPickTaskProps) {
  const [picked, setPicked] = useState(value);
  return (
    <BossPickTask
      {...props}
      value={picked}
      onSelect={(option) => {
        setPicked(option);
        onSelect(option);
      }}
    />
  );
}

const meta = {
  title: 'Screens/Boss pick one',
  component: BossPickTask,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(bossPickTaskMeta) } },
    controls: { disable: true },
  },
  args: {
    word: 'der Bahnhof',
    options: [],
    value: null,
    onSelect: fn(),
  },
  render: (args, { globals }) => {
    const appLanguage = appLanguageOf(globals);
    const right = bahnhof.translations[appLanguage] ?? '';
    return (
      <PickDemo
        {...args}
        options={[
          right,
          appLanguage === 'ru' ? 'яблоко' : 'apple',
          appLanguage === 'ru' ? 'сыр' : 'cheese',
        ]}
        correctAnswer={args.correctAnswer && right}
      />
    );
  },
} satisfies Meta<typeof BossPickTask>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const right = bahnhof.translations[appLanguageOf(globals)] ?? '';

    expect(await canvas.findByText('der Bahnhof')).toBeTruthy();
    expect(canvas.getByText(t('boss.pickPrompt'))).toBeTruthy();
    await userEvent.click(canvas.getByRole('radio', { name: right }));
    expect(args.onSelect).toHaveBeenCalledWith(right);
  },
};

export const Correct: Story = {
  args: { correctAnswer: 'revealed' },
  render: (args, { globals }) => {
    const appLanguage = appLanguageOf(globals);
    const right = bahnhof.translations[appLanguage] ?? '';
    return (
      <PickDemo
        {...args}
        value={right}
        options={[right, appLanguage === 'ru' ? 'яблоко' : 'apple']}
        correctAnswer={right}
      />
    );
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText('der Bahnhof')).toBeTruthy();
    expect(
      canvas.getAllByRole('img', { name: t('answer.correct') }).length,
    ).toBeGreaterThan(0);
  },
};

export const Wrong: Story = {
  args: { correctAnswer: 'revealed' },
  render: (args, { globals }) => {
    const appLanguage = appLanguageOf(globals);
    const right = bahnhof.translations[appLanguage] ?? '';
    const wrong = appLanguage === 'ru' ? 'яблоко' : 'apple';
    return (
      <PickDemo
        {...args}
        value={wrong}
        options={[right, wrong]}
        correctAnswer={right}
      />
    );
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText('der Bahnhof')).toBeTruthy();
    expect(
      canvas.getAllByRole('img', { name: t('answer.wrong') }).length,
    ).toBeGreaterThan(0);
  },
};
