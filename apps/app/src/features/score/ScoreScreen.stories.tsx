import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, within } from 'storybook/test';

import { TabBar } from '../../components/TabBar/TabBar';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { badgeIds } from '@daily-chunk/core';
import { badgeKeys } from './score-keys';
import { mainTabs } from '../navigation/main-tabs';
import { ScoreScreen, type ScoreScreenProps } from './ScoreScreen';
import { scoreScreenMeta } from './ScoreScreen.meta';

function ScoreDemo(props: ScoreScreenProps) {
  return (
    <View className="min-h-screen">
      <ScoreScreen {...props} />
      <WithText>
        {(t) => (
          <TabBar
            tabs={mainTabs(t)}
            activeKey="score"
            accessibilityLabel={t('nav.main')}
            onSelect={fn()}
          />
        )}
      </WithText>
    </View>
  );
}

const noBadges = {
  streak: { isEarned: false, current: 0, total: 7 },
  articleAce: { isEarned: false, current: 0, total: 50 },
  bossDown: { isEarned: false, current: 0, total: 2 },
};
const allBadges = {
  streak: { isEarned: true, current: 7, total: 7 },
  articleAce: { isEarned: true, current: 50, total: 50 },
  bossDown: { isEarned: true, current: 2, total: 2 },
};

const meta = {
  title: 'Screens/Score',
  component: ScoreScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(scoreScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    lessonCount: 13,
    badges: { ...noBadges, streak: allBadges.streak },
  },
  argTypes: {},
  render: (args) => <ScoreDemo {...args} />,
} satisfies Meta<typeof ScoreScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findAllByText(t('score.title'))).not.toHaveLength(0);
    expect(
      canvas.getByText(t('score.rankOf', { rank: 2, total: 8 })),
    ).toBeTruthy();
    expect(canvas.getAllByText(t('score.ranks.2'))).toHaveLength(2);
    expect(
      canvas.getByText(t('score.progress', { count: 13, left: 7 })),
    ).toBeTruthy();
    expect(
      canvas.getByText(t('score.nextRank', { name: t('score.ranks.3') })),
    ).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('score.rankStarLabel', { rank: 2 }) }),
    ).toBeTruthy();
  },
};

export const Rookie: Story = {
  args: { lessonCount: 0, badges: noBadges },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(t('score.rankOf', { rank: 1, total: 8 })),
    ).toBeTruthy();
    expect(
      canvas.getByText(t('score.progress', { count: 0, left: 10 })),
    ).toBeTruthy();
    expect(
      canvas.getByLabelText(
        `${t('score.badges.streak')}. ${t('score.badgeNotEarned')}. ${t('score.badgeProgress.streak', { current: 0, total: 7 })}. ${t('score.badgeRules.streak')}`,
      ),
    ).toBeTruthy();
  },
};

export const AllBadges: Story = {
  args: {
    lessonCount: 13,
    badges: allBadges,
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    for (const id of badgeIds) {
      expect(
        await canvas.findByLabelText(
          `${t(badgeKeys[id].name)}. ${t('score.badgeEarned')}. ${t(badgeKeys[id].rule)}`,
        ),
      ).toBeTruthy();
    }
  },
};

export const TopRank: Story = {
  args: { lessonCount: 75 },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(t('score.rankOf', { rank: 8, total: 8 })),
    ).toBeTruthy();
    expect(canvas.getByText(t('score.topRank'))).toBeTruthy();
    expect(
      canvas.getByText(t('score.progressTop', { count: 75 })),
    ).toBeTruthy();
  },
};
