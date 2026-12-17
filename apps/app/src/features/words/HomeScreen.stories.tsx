import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { LessonResume } from '../../components/LessonResume/LessonResume';
import { TabBar } from '../../components/TabBar/TabBar';
import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { createWordFields } from '../../lib/word-fields';
import { homeDemo } from '../../mocks/home';
import { mainTabs } from '../navigation/main-tabs';
import { HomeScreen, type HomeScreenProps } from './HomeScreen';
import { homeScreenMeta } from './HomeScreen.meta';

function HomeDemo({ words, onWordsChange, ...props }: HomeScreenProps) {
  const [typedWords, setTypedWords] = useState(words);

  return (
    <View className="min-h-screen">
      <HomeScreen
        {...props}
        words={typedWords}
        onWordsChange={(next) => {
          setTypedWords(next);
          onWordsChange(next);
        }}
      />
      <WithText>
        {(t) => (
          <TabBar
            tabs={mainTabs(t)}
            activeKey="index"
            accessibilityLabel={t('nav.main')}
            onSelect={fn()}
          />
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Screens/Home',
  component: HomeScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(homeScreenMeta) } },
    controls: { include: ['dueForReviewCount'] },
  },
  args: {
    dueForReviewCount: homeDemo.dueForReviewCount,
    bossRound: homeDemo.bossRound,
    words: createWordFields(homeDemo.typedWords),
    minimumWords: homeDemo.minimumWords,
    maxWords: homeDemo.maxWords,
    onWordsChange: fn(),
    onWordsLeftOut: fn(),
    onOpenReview: fn(),
    onOpenBossRound: fn(),
    onStartBossRound: fn(),
    onCheckWords: fn(),
  },
  argTypes: {
    dueForReviewCount: {
      control: 'number',
      description: 'Words due for review today.',
    },
  },
  render: (args) => <HomeDemo {...args} />,
} satisfies Meta<typeof HomeScreen>;

export default meta;

type Story = StoryObj<typeof HomeScreen>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const { lessonsDone, lessonsTotal } = args.bossRound;
    await canvas.findByRole('textbox', {
      name: t('home.wordField', { number: 1 }),
    });
    const check = canvas.getByRole('button', { name: t('home.checkWords') });
    const boss = canvas.getByRole('button', {
      name: new RegExp(
        t('home.bossRound', { count: lessonsTotal - lessonsDone }),
      ),
    });
    const tabBar = canvas.getByRole('tablist', { name: t('nav.main') });

    for (const [index, word] of homeDemo.typedWords.entries()) {
      expect(
        (
          canvas.getByRole('textbox', {
            name: t('home.wordField', { number: index + 1 }),
          }) as HTMLInputElement
        ).value,
      ).toBe(word);
    }
    expect(
      canvas.getByText(
        t('home.wordCount', {
          count: 4,
          max: homeDemo.maxWords,
          min: homeDemo.minimumWords,
        }),
        { exact: false },
      ),
    ).toBeTruthy();
    expect(
      canvas.getByText(t('home.chunkLine'), { exact: false }),
    ).toBeTruthy();
    expect(canvas.getByText(t('home.addWords'))).toBeTruthy();
    expect(toRem(check.getBoundingClientRect().height)).toBe(4);
    expect(
      toRem(
        canvas
          .getByText(t('home.bossRound', { count: lessonsTotal - lessonsDone }))
          .getBoundingClientRect().height,
      ),
    ).toBeLessThan(2);
    expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth,
    );
    expect(check.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      tabBar.getBoundingClientRect().top,
    );
    expect(tabBar.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight + 1,
    );

    await userEvent.click(check);
    await userEvent.click(boss);
    await userEvent.click(
      canvas.getByRole('link', {
        name: t('home.dueForReview', { count: args.dueForReviewCount }),
      }),
    );

    expect(args.onCheckWords).toHaveBeenCalledTimes(1);
    expect(args.onOpenBossRound).toHaveBeenCalledTimes(1);
    expect(args.onOpenReview).toHaveBeenCalledTimes(1);
  },
};

export const NothingDue: Story = {
  args: { dueForReviewCount: 0 },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('button', { name: t('home.checkWords') }),
    ).toBeTruthy();
    expect(canvas.queryByRole('link', { name: /›/ })).toBeNull();
    expect(canvas.queryByText(t('home.dueForReview', { count: 0 }))).toBeNull();
  },
};

export const TooFewWords: Story = {
  args: { words: createWordFields(['Bahnhöfe', '', '']) },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const secondField = await canvas.findByRole('textbox', {
      name: t('home.wordField', { number: 2 }),
    });
    const thirdField = canvas.getByRole('textbox', {
      name: t('home.wordField', { number: 3 }),
    });
    const check = canvas.getByRole('button', { name: t('home.checkWords') });

    expect(check.getAttribute('aria-disabled')).toBe('true');
    expect(
      canvas.getByText(
        t('home.wordCount', {
          count: 1,
          max: homeDemo.maxWords,
          min: homeDemo.minimumWords,
        }),
        { exact: false },
      ),
    ).toBeTruthy();

    await userEvent.type(secondField, 'Fahrkarte');
    await userEvent.type(thirdField, 'Gleis');

    expect(check.getAttribute('aria-disabled')).not.toBe('true');
    expect(
      canvas.getByText(
        t('home.wordCount', {
          count: 3,
          max: homeDemo.maxWords,
          min: homeDemo.minimumWords,
        }),
        { exact: false },
      ),
    ).toBeTruthy();
    expect(args.onWordsChange).toHaveBeenCalled();
  },
};

export const NoWordsRecognised: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <WithText>
      {(t) => <HomeDemo {...args} notice={t('home.noWordsRecognised')} />}
    </WithText>
  ),
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const notice = await canvas.findByRole('status');

    expect(notice.textContent).toBe(t('home.noWordsRecognised'));
    expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth,
    );
  },
};

export const UnfinishedLesson: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <WithText>
      {(t) => (
        <HomeDemo
          {...args}
          lessonResume={
            <LessonResume
              label={t('lessons.progress', { number: 1, done: 3, total: 7 })}
              percentLabel={t('lessons.percent', { percent: 43 })}
              doneSections={3}
              continueLabel={t('lessons.continueLessonLink')}
              onContinue={fn()}
              moreLabel={t('lessons.moreUnfinished', { count: 2 })}
              onOpenLessons={fn()}
            />
          }
        />
      )}
    </WithText>
  ),
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const quote = await canvas.findByText(t('home.chunkLine'), {
      exact: false,
    });
    const finish = canvas.getByRole('button', {
      name: t('lessons.continueLessonLink'),
    });
    const bossRound = canvas.getByText(
      t('home.bossRound', {
        count: homeDemo.bossRound.lessonsTotal - homeDemo.bossRound.lessonsDone,
      }),
    );

    expect(toRem(getComputedStyle(quote).fontSize)).toBe(1.25);
    expect(finish.getBoundingClientRect().top).toBeGreaterThan(
      quote.getBoundingClientRect().bottom,
    );
    expect(bossRound.getBoundingClientRect().top).toBeGreaterThan(
      finish.getBoundingClientRect().bottom,
    );
    expect(
      canvas.getByRole('link', {
        name: t('lessons.moreUnfinished', { count: 2 }),
      }),
    ).toBeTruthy();
  },
};

export const BossReady: Story = {
  args: { bossRound: { lessonsDone: 5, lessonsTotal: 5 } },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('button', {
        name: new RegExp(t('home.bossRoundReady')),
      }),
    ).toBeTruthy();
    await userEvent.click(canvas.getByRole('link', { name: t('boss.start') }));
    expect(args.onStartBossRound).toHaveBeenCalledTimes(1);
    expect(args.onOpenBossRound).not.toHaveBeenCalled();
  },
};
