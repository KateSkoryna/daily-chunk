import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { demoWords } from '../../mocks/words';
import { Text } from '../ui/text';
import {
  LessonWords,
  type LessonWordsPlacement,
  type LessonWordsProps,
} from './LessonWords';
import { lessonWordsMeta } from './LessonWords.meta';

const placements: LessonWordsPlacement[] = ['below', 'above'];

function LessonWordsDemo({
  isOpen,
  onToggle,
  placement,
}: Pick<LessonWordsProps, 'isOpen' | 'onToggle' | 'placement'>) {
  const [open, setOpen] = useState(isOpen);

  return (
    <View
      className={placement === 'above' ? 'p-gutter pt-64' : 'p-gutter pb-64'}
    >
      <WithText>
        {(t) => (
          <LessonWords
            buttonLabel={t('lessons.wordsButton', { number: 1 })}
            title={t('lessons.wordsTitle', {
              number: 1,
              words: t('lessons.wordCount', { count: demoWords.length }),
            })}
            words={demoWords}
            targetLanguage="de"
            placement={placement}
            isOpen={open}
            onToggle={() => {
              setOpen(!open);
              onToggle();
            }}
          >
            <Text variant="ui" className="text-muted-foreground">
              {t('lessons.words')}
            </Text>
          </LessonWords>
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Components/LessonWords',
  component: LessonWords,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(lessonWordsMeta) } },
  },
  args: {
    buttonLabel: '',
    title: '',
    words: demoWords,
    targetLanguage: 'de',
    isOpen: false,
    placement: 'below',
    onToggle: fn(),
  },
  argTypes: {
    placement: {
      control: 'select',
      options: placements,
      description: 'below for an unfinished lesson, above for a finished one.',
    },
    isOpen: { control: 'boolean', description: 'Whether the words are shown.' },
    onToggle: { description: 'Called when the book button is pressed.' },
  },
  render: (args) => (
    <LessonWordsDemo
      key={String(args.isOpen)}
      isOpen={args.isOpen}
      onToggle={args.onToggle}
      placement={args.placement}
    />
  ),
} satisfies Meta<typeof LessonWords>;

export default meta;

type Story = StoryObj<typeof meta>;

function wordsButton(
  canvasElement: HTMLElement,
  t: ReturnType<typeof textFor>,
) {
  return within(canvasElement).findByRole('button', {
    name: t('lessons.wordsButton', { number: 1 }),
  });
}

function wordGroup(canvasElement: HTMLElement, t: ReturnType<typeof textFor>) {
  return within(canvasElement).queryByRole('group', {
    name: t('lessons.wordsTitle', {
      number: 1,
      words: t('lessons.wordCount', { count: demoWords.length }),
    }),
  });
}

export const Default: Story = {
  parameters: { controls: { include: ['placement', 'isOpen'] } },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const button = await wordsButton(canvasElement, t);
    const bounds = button.getBoundingClientRect();

    expect(button).toHaveAttribute('aria-expanded', String(args.isOpen));
    expect(toRem(bounds.width)).toBeGreaterThanOrEqual(3);
    expect(toRem(bounds.height)).toBeGreaterThanOrEqual(3);
    expect(toRem(getComputedStyle(button).borderTopWidth)).toBe(0.125);

    await userEvent.click(button);
    expect(args.onToggle).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute('aria-expanded', String(!args.isOpen));
    expect(wordGroup(canvasElement, t) !== null).toBe(!args.isOpen);
  },
};

export const OpenBelow: Story = {
  args: { isOpen: true, placement: 'below' },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const button = await wordsButton(canvasElement, t);
    const group = wordGroup(canvasElement, t)!;

    expect(within(group).getByText('Bahnhof', { exact: false })).toBeTruthy();
    expect(group.textContent).toContain('der');
    expect(within(group).getByText('verspätet')).toBeTruthy();
    expect(group.getBoundingClientRect().top).toBeGreaterThan(
      button.getBoundingClientRect().bottom,
    );
    expect(getComputedStyle(button).borderTopColor).toBe(
      getComputedStyle(group).borderTopColor,
    );
  },
};

export const OpenAbove: Story = {
  args: { isOpen: true, placement: 'above' },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const button = await wordsButton(canvasElement, t);
    const group = wordGroup(canvasElement, t)!;

    expect(group.getBoundingClientRect().bottom).toBeLessThan(
      button.getBoundingClientRect().top,
    );
    expect(Math.round(group.getBoundingClientRect().width)).toBeGreaterThan(
      Math.round(button.getBoundingClientRect().width) * 3,
    );
  },
};
