import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { TabBar } from '../../components/TabBar/TabBar';
import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import {
  demoLessons,
  finishedDemoLesson,
  lessonsTabNow,
  unfinishedDemoLesson,
} from '../../mocks/lessons-tab';
import { demoProfile } from '../../mocks/profile';
import { demoWords } from '../../mocks/words';
import { mainTabs } from '../navigation/main-tabs';
import { LessonsScreen, type LessonsScreenProps } from './LessonsScreen';
import { lessonsScreenMeta } from './LessonsScreen.meta';

function LessonsDemo(props: LessonsScreenProps) {
  return (
    <View className="min-h-screen">
      <LessonsScreen {...props} />
      <WithText>
        {(t) => (
          <TabBar
            tabs={mainTabs(t)}
            activeKey="lessons"
            accessibilityLabel={t('nav.main')}
            onSelect={fn()}
          />
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Screens/Lessons',
  component: LessonsScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(lessonsScreenMeta) } },
    controls: { include: ['xp', 'streak'] },
  },
  args: {
    xp: finishedDemoLesson.xpEarned,
    streak: demoProfile.currentStreak,
    lessons: demoLessons,
    words: demoWords,
    targetLanguage: 'de',
    now: lessonsTabNow,
    onContinueLesson: fn(),
    onOpenMenu: fn(),
  },
  argTypes: {
    xp: { control: 'number', description: 'Total XP of finished lessons.' },
    streak: { control: 'number', description: 'Days in a row.' },
  },
  render: (args) => <LessonsDemo {...args} />,
} satisfies Meta<typeof LessonsScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

type Text = ReturnType<typeof textFor>;

async function lessonHead(canvasElement: HTMLElement, t: Text, number: number) {
  const name = t('lesson.title', { number });
  const buttons = await within(canvasElement).findAllByRole('button');
  const head = buttons.find(
    (button) =>
      button.hasAttribute('aria-expanded') &&
      button.textContent?.startsWith(String(number)) &&
      button.textContent.includes(name),
  );
  expect(head).toBeTruthy();
  return head!;
}

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const notFinished = await canvas.findByText(t('lessons.notFinished'));
    const finished = canvas.getByText(t('lessons.finished'));
    const heads = await Promise.all(
      [1, 2, 3].map((number) => lessonHead(canvasElement, t, number)),
    );

    expect(
      heads.every((head) => head.getAttribute('aria-expanded') === 'false'),
    ).toBe(true);
    expect(heads[0]!.getBoundingClientRect().top).toBeGreaterThan(
      notFinished.getBoundingClientRect().bottom,
    );
    expect(finished.getBoundingClientRect().top).toBeGreaterThan(
      heads[1]!.getBoundingClientRect().bottom,
    );
    expect(heads[2]!.getBoundingClientRect().top).toBeGreaterThan(
      finished.getBoundingClientRect().bottom,
    );
    expect(heads[2]!.textContent).toContain(
      t('lessons.finishedLine', {
        when: t('lessons.yesterday'),
        words: t('lessons.wordCount', { count: 4 }),
      }),
    );
    expect(heads[2]!.textContent).not.toContain('XP');
    expect(
      canvas.queryByRole('button', { name: t('lessons.continueLesson') }),
    ).toBeNull();
  },
};

export const UnfinishedLessonOpen: Story = {
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const head = await lessonHead(canvasElement, t, 1);

    await userEvent.click(head);
    expect(head).toHaveAttribute('aria-expanded', 'true');
    expect(
      canvas.getByText(t('lessons.sectionCount', { done: 3, total: 7 })),
    ).toBeTruthy();
    expect(
      canvas.getByText(t('lessons.percent', { percent: 92 })),
    ).toBeTruthy();
    expect(canvas.getByText('60')).toBeTruthy();

    const finish = canvas.getByRole('button', {
      name: t('lessons.continueLesson'),
    });
    const book = canvas.getByRole('button', {
      name: t('lessons.wordsButton', { number: 1 }),
    });
    expect(Math.round(finish.getBoundingClientRect().height)).toBe(
      Math.round(book.getBoundingClientRect().height),
    );

    await userEvent.click(finish);
    expect(args.onContinueLesson).toHaveBeenCalledWith('lesson-1');

    await userEvent.click(await lessonHead(canvasElement, t, 2));
    expect(
      canvas.getByRole('button', { name: t('lessons.startLesson') }),
    ).toBeTruthy();
    expect(
      canvas.queryByRole('button', { name: t('lessons.continueLesson') }),
    ).toBeNull();

    const other = await lessonHead(canvasElement, t, 3);
    await userEvent.click(other);
    expect(head).toHaveAttribute('aria-expanded', 'false');
    expect(
      canvas.queryByRole('button', { name: t('lessons.continueLesson') }),
    ).toBeNull();
  },
};

export const UnfinishedLessonWords: Story = {
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    await userEvent.click(await lessonHead(canvasElement, t, 1));
    const book = canvas.getByRole('button', {
      name: t('lessons.wordsButton', { number: 1 }),
    });

    await userEvent.click(book);
    const group = canvas.getByRole('group', {
      name: t('lessons.wordsTitle', {
        number: 1,
        words: t('lessons.wordCount', { count: 4 }),
      }),
    });
    const nextLesson = await lessonHead(canvasElement, t, 2);

    expect(group.getBoundingClientRect().top).toBeGreaterThan(
      book.getBoundingClientRect().bottom,
    );
    expect(group.textContent).toContain('Bahnhof');
    expect(
      document.elementFromPoint(
        group.getBoundingClientRect().left + 20,
        nextLesson.getBoundingClientRect().top + 10,
      ) === nextLesson,
    ).toBe(false);
  },
};

export const FinishedLessonOpen: Story = {
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    await userEvent.click(await lessonHead(canvasElement, t, 3));

    expect(
      canvas.getAllByText(t('lessons.sectionCount', { done: 7, total: 7 })),
    ).not.toHaveLength(0);
    expect(canvas.getAllByText('240')).toHaveLength(2);
    expect(canvas.getByText(t('lessons.words'))).toBeTruthy();
    expect(
      canvas.queryByRole('button', { name: t('lessons.continueLesson') }),
    ).toBeNull();

    const book = canvas.getByRole('button', {
      name: t('lessons.wordsButton', { number: 3 }),
    });
    await userEvent.click(book);
    const group = canvas.getByRole('group', {
      name: t('lessons.wordsTitle', {
        number: 3,
        words: t('lessons.wordCount', { count: 4 }),
      }),
    });
    expect(group.getBoundingClientRect().bottom).toBeLessThan(
      book.getBoundingClientRect().top,
    );
    expect(toRem(getComputedStyle(group).borderTopWidth)).toBe(0.125);
  },
};

export const LastLessonWords: Story = {
  args: { lessons: [unfinishedDemoLesson], xp: 0 },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    await userEvent.click(await lessonHead(canvasElement, t, 1));
    const book = canvas.getByRole('button', {
      name: t('lessons.wordsButton', { number: 1 }),
    });

    await userEvent.click(book);
    const group = canvas.getByRole('group', {
      name: t('lessons.wordsTitle', {
        number: 1,
        words: t('lessons.wordCount', { count: 4 }),
      }),
    });
    expect(group.getBoundingClientRect().bottom).toBeLessThan(
      book.getBoundingClientRect().top,
    );
  },
};

export const NoLessons: Story = {
  args: { lessons: [], xp: 0 },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('lessons.empty'))).toBeTruthy();
    expect(canvas.queryByText(t('lessons.notFinished'))).toBeNull();
    expect(canvas.queryByText(t('lessons.finished'))).toBeNull();
  },
};
