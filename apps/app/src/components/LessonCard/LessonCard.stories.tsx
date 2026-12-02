import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { LessonStepper } from '../LessonStepper/LessonStepper';
import { Text } from '../ui/text';
import { LessonCard, type LessonCardProps } from './LessonCard';
import { lessonCardMeta } from './LessonCard.meta';

function LessonCardDemo({
  isOpen,
  onToggle,
}: Pick<LessonCardProps, 'isOpen' | 'onToggle'>) {
  const [open, setOpen] = useState(isOpen);

  return (
    <View className="p-gutter">
      <WithText>
        {(t) => (
          <LessonCard
            number={1}
            isOpen={open}
            onToggle={() => {
              setOpen(!open);
              onToggle();
            }}
            head={
              <LessonStepper
                variant="progress"
                total={7}
                current={3}
                label={t('lesson.title', { number: 1 })}
                xpLabel={t('lessons.percent', { percent: 43 })}
              />
            }
          >
            <LessonCard.Stats>
              <LessonCard.Stat
                label={t('lessons.sections')}
                value={t('lessons.sectionCount', { done: 3, total: 7 })}
              />
              <LessonCard.Stat
                label={t('lessons.accuracy')}
                value={t('lessons.percent', { percent: 92 })}
                tone="accuracy"
              />
              <LessonCard.Stat label={t('lessons.xp')} value="60" tone="xp" />
            </LessonCard.Stats>
          </LessonCard>
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Components/LessonCard',
  component: LessonCard,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(lessonCardMeta) } },
  },
  args: { number: 1, head: null, isOpen: false, onToggle: fn() },
  argTypes: {
    isOpen: {
      control: 'boolean',
      description: 'Whether the statistics of the lesson are shown.',
    },
    onToggle: { description: 'Called when the head is pressed.' },
    number: { control: false, description: 'The lesson number.' },
    head: { control: false, description: 'The head slot.' },
  },
  render: (args) => (
    <LessonCardDemo
      key={String(args.isOpen)}
      isOpen={args.isOpen}
      onToggle={args.onToggle}
    />
  ),
} satisfies Meta<typeof LessonCard>;

export default meta;

type Story = StoryObj<typeof meta>;

async function head(canvasElement: HTMLElement, t: ReturnType<typeof textFor>) {
  const buttons = await within(canvasElement).findAllByRole('button');
  const found = buttons.find((button) =>
    button.textContent?.includes(t('lesson.title', { number: 1 })),
  );
  expect(found).toBeTruthy();
  return found!;
}

export const Default: Story = {
  parameters: { controls: { include: ['isOpen'] } },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const button = await head(canvasElement, t);
    const card = button.parentElement!;

    expect(button).toHaveAttribute('aria-expanded', String(args.isOpen));
    expect(toRem(button.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
      3,
    );
    expect(toRem(getComputedStyle(card).borderTopWidth)).toBe(0.125);
    const closedBorder = getComputedStyle(card).borderTopColor;

    await userEvent.click(button);
    expect(args.onToggle).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute('aria-expanded', String(!args.isOpen));
    expect(
      within(canvasElement).queryByText(t('lessons.accuracy')) !== null,
    ).toBe(!args.isOpen);
    expect(getComputedStyle(card).borderTopColor).not.toBe(closedBorder);
  },
};

export const Open: Story = {
  args: { isOpen: true },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const button = await head(canvasElement, t);
    const labels = [
      t('lessons.sections'),
      t('lessons.accuracy'),
      t('lessons.xp'),
    ].map((label) => canvas.getByText(label));
    const tops = new Set(
      labels.map((label) => Math.round(label.getBoundingClientRect().top)),
    );

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(tops.size).toBe(1);
    expect(labels[0]!.getBoundingClientRect().top).toBeGreaterThan(
      button.getBoundingClientRect().bottom,
    );
    expect(canvas.getByText('60')).toBeTruthy();
  },
};

export const FinishedHead: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <View className="p-gutter">
      <WithText>
        {(t) => (
          <LessonCard
            {...args}
            number={3}
            head={
              <View className="gap-1">
                <Text variant="label-sm">
                  {t('lesson.title', { number: 3 })}
                </Text>
                <Text variant="caption" className="text-muted-foreground">
                  {t('lessons.finishedLine', {
                    when: t('lessons.yesterday'),
                    words: t('lessons.wordCount', { count: 4 }),
                  })}
                </Text>
              </View>
            }
          />
        )}
      </WithText>
    </View>
  ),
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(
        t('lessons.finishedLine', {
          when: t('lessons.yesterday'),
          words: t('lessons.wordCount', { count: 4 }),
        }),
      ),
    ).toBeTruthy();
    expect(canvas.queryByText(/XP/)).toBeNull();
  },
};
