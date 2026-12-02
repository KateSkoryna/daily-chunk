import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { LessonResume, type LessonResumeProps } from './LessonResume';
import { lessonResumeMeta } from './LessonResume.meta';

function LessonResumeDemo({
  hasMore,
  onContinue,
  onOpenLessons,
}: { hasMore: boolean } & Pick<
  LessonResumeProps,
  'onContinue' | 'onOpenLessons'
>) {
  return (
    <View className="p-gutter">
      <WithText>
        {(t) => (
          <LessonResume
            label={t('lessons.progress', { number: 1, done: 3, total: 7 })}
            percentLabel={t('lessons.percent', { percent: 43 })}
            doneSections={3}
            continueLabel={t('lessons.continueLessonLink')}
            onContinue={onContinue}
            moreLabel={
              hasMore ? t('lessons.moreUnfinished', { count: 2 }) : undefined
            }
            onOpenLessons={onOpenLessons}
          />
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Components/LessonResume',
  component: LessonResume,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(lessonResumeMeta) } },
  },
  args: {
    label: '',
    percentLabel: '',
    doneSections: 3,
    continueLabel: '',
    onContinue: fn(),
    onOpenLessons: fn(),
  },
  argTypes: {
    onContinue: { description: 'Called by Continue lesson.' },
    onOpenLessons: { description: 'Called by the link to the Lessons tab.' },
  },
  render: (args) => (
    <LessonResumeDemo
      hasMore={false}
      onContinue={args.onContinue}
      onOpenLessons={args.onOpenLessons}
    />
  ),
} satisfies Meta<typeof LessonResume>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const finish = await canvas.findByRole('button', {
      name: t('lessons.continueLessonLink'),
    });

    expect(
      canvas.getByText(t('lessons.progress', { number: 1, done: 3, total: 7 })),
    ).toBeTruthy();
    expect(
      canvas.getByText(t('lessons.percent', { percent: 43 })),
    ).toBeTruthy();
    expect(toRem(finish.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
      3,
    );

    await userEvent.click(finish);
    expect(args.onContinue).toHaveBeenCalledTimes(1);
    expect(canvas.queryByRole('link')).toBeNull();
  },
};

export const MoreUnfinished: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <LessonResumeDemo
      hasMore
      onContinue={args.onContinue}
      onOpenLessons={args.onOpenLessons}
    />
  ),
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const finish = await canvas.findByRole('button', {
      name: t('lessons.continueLessonLink'),
    });
    const more = canvas.getByRole('link', {
      name: t('lessons.moreUnfinished', { count: 2 }),
    });

    expect(more.getBoundingClientRect().left).toBeGreaterThan(
      finish.getBoundingClientRect().right,
    );
    expect(toRem(more.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
      3,
    );
    await userEvent.click(more);
    expect(args.onOpenLessons).toHaveBeenCalledTimes(1);
  },
};
