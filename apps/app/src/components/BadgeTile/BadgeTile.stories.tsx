import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { BadgeTile } from './BadgeTile';
import { badgeTileMeta } from './BadgeTile.meta';

const meta = {
  title: 'Components/BadgeTile',
  component: BadgeTile,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(badgeTileMeta) } },
    controls: { include: ['iconName', 'tone', 'isEarned', 'progressPercent'] },
  },
  args: {
    label: '',
    accessibilityLabel: '',
    iconName: 'flame',
    tone: 'chart-2',
    isEarned: true,
    progressLabel: '',
    progressPercent: 100,
  },
  argTypes: {
    iconName: {
      control: 'select',
      options: ['flame', 'book', 'boss', 'trophy'],
      description: 'The icon on the square when the badge is earned.',
    },
    progressPercent: {
      control: { type: 'range', min: 0, max: 100, step: 10 },
      description: 'How far towards the badge the person is, 0 to 100.',
    },
    tone: {
      control: 'select',
      options: ['chart-2', 'chart-3', 'chart-4'],
      description: 'The colour of the square when the badge is earned.',
    },
    isEarned: {
      control: 'boolean',
      description:
        'Earned: coloured square with its icon and a shadow. Not earned: grey square with a lock.',
    },
  },
  render: (args) => (
    <View className="w-40 p-gutter">
      <WithText>
        {(t) => (
          <BadgeTile
            {...args}
            label={t('score.badges.streak')}
            progressLabel={
              args.isEarned
                ? t('score.badgeEarned')
                : t('score.badgeProgress.streak', { current: 3, total: 7 })
            }
            accessibilityLabel={`${t('score.badges.streak')}. ${
              args.isEarned ? t('score.badgeEarned') : t('score.badgeNotEarned')
            }`}
          />
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof BadgeTile>;

export default meta;

type Story = StoryObj<typeof BadgeTile>;

export const Earned: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const tile = await within(canvasElement).findByLabelText(
      `${t('score.badges.streak')}. ${t('score.badgeEarned')}`,
    );

    expect(tile).toBeTruthy();
    expect(within(tile).getByText(t('score.badgeEarned'))).toBeTruthy();
  },
};

export const NotEarned: Story = {
  args: { isEarned: false, progressPercent: 43 },
  parameters: { controls: { include: ['tone', 'progressPercent'] } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const tile = await within(canvasElement).findByLabelText(
      `${t('score.badges.streak')}. ${t('score.badgeNotEarned')}`,
    );

    expect(tile).toBeTruthy();
    expect(
      within(tile).getByText(
        t('score.badgeProgress.streak', { current: 3, total: 7 }),
      ),
    ).toBeTruthy();
  },
};
