import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { TabBar } from '../../components/TabBar/TabBar';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import {
  statsDemoLessons,
  statsDemoNow,
  statsDemoPracticeTime,
  statsDemoReviewLogs,
  statsDemoWords,
} from '../../mocks/stats-demo';
import { mainTabs } from '../navigation/main-tabs';
import { StatsScreen, type StatsScreenProps } from './StatsScreen';
import { statsScreenMeta } from './StatsScreen.meta';

function StatsDemo(props: StatsScreenProps) {
  return (
    <View className="min-h-screen">
      <StatsScreen {...props} />
      <WithText>
        {(t) => (
          <TabBar
            tabs={mainTabs(t)}
            activeKey="stats"
            accessibilityLabel={t('nav.main')}
            onSelect={fn()}
          />
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Screens/Stats',
  component: StatsScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(statsScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    words: statsDemoWords,
    reviewLogs: statsDemoReviewLogs,
    lessons: statsDemoLessons,
    targetLanguage: 'de',
    nativeLanguage: 'en',
    now: statsDemoNow,
    practiceTime: statsDemoPracticeTime,
  },
  argTypes: {},
  render: (args) => <StatsDemo {...args} />,
} satisfies Meta<typeof StatsScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Week: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findAllByText(t('stats.title'))).not.toHaveLength(0);
    expect(
      canvas.getByRole('img', { name: t('stats.chartWeek', { count: 9 }) }),
    ).toBeTruthy();
    expect(canvas.getByText(t('stats.totalWeek', { count: 9 }))).toBeTruthy();
    expect(canvas.getByText('14–20.12.26')).toBeTruthy();
    expect(canvas.getAllByText(t('stats.days.mon'))).not.toHaveLength(0);
    expect(canvas.getByText(t('stats.minutes', { count: 74 }))).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('stats.chartParts', { count: 9 }) }),
    ).toBeTruthy();
    expect(canvas.getByText(t('stats.successTitle'))).toBeTruthy();
    expect(canvas.getByText(t('stats.hardestTitle'))).toBeTruthy();
    expect(canvas.getByText(t('stats.speechTile'))).toBeTruthy();
    expect(
      canvas.getAllByText(t('stats.partsOfSpeech.adjective')),
    ).not.toHaveLength(0);
    expect(canvas.getByText('das')).toBeTruthy();
    expect(canvas.getByText('der')).toBeTruthy();
    expect(canvas.getAllByText(t('stats.partsOfSpeech.verb'))).not.toHaveLength(
      0,
    );
    expect(canvas.getByText(t('lesson.tasks.gap-fill'))).toBeTruthy();
  },
};

export const Month: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole('tab', { name: t('stats.month') }),
    );

    expect(
      await canvas.findByRole('img', {
        name: t('stats.chartMonth', { count: 9 }),
      }),
    ).toBeTruthy();
    expect(canvas.getByText(`${t('stats.monthsShort.dec')} 2026`)).toBeTruthy();
    expect(canvas.getByText(t('stats.weekNumber', { number: 5 }))).toBeTruthy();
  },
};

export const Year: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole('tab', { name: t('stats.year') }),
    );

    expect(
      await canvas.findByRole('img', {
        name: t('stats.chartYear', { count: 9 }),
      }),
    ).toBeTruthy();
    expect(canvas.getByText('2026')).toBeTruthy();
    expect(canvas.getByText(t('stats.totalYear', { count: 9 }))).toBeTruthy();
  },
};

export const NoData: Story = {
  args: { words: [], reviewLogs: [], lessons: [], practiceTime: undefined },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('img', {
        name: t('stats.chartWeek', { count: 0 }),
      }),
    ).toBeTruthy();
    expect(canvas.getAllByText(t('stats.noAnswers'))).toHaveLength(8);
  },
};
