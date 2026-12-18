import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { rankNameKeys } from '../../features/score/score-keys';
import { RankLadder } from './RankLadder';
import { rankLadderMeta } from './RankLadder.meta';

const meta = {
  title: 'Components/RankLadder',
  component: RankLadder,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(rankLadderMeta) } },
    controls: { include: ['lessonCount'] },
  },
  args: { lessonCount: 13, ranks: [] },
  argTypes: {
    lessonCount: {
      control: { type: 'number', min: 0, max: 80 },
      description: 'How many lessons the person has finished.',
    },
  },
  render: (args) => (
    <View className="p-gutter">
      <WithText>
        {(t) => (
          <RankLadder
            {...args}
            ranks={Array.from({ length: 8 }, (_, index) => ({
              startsAt: index * 10,
              name: t(rankNameKeys[index]!),
            }))}
          />
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof RankLadder>;

export default meta;

type Story = StoryObj<typeof RankLadder>;

async function rows(
  canvasElement: HTMLElement,
  globals: Record<string, unknown>,
) {
  const t = textFor(globals);
  const list = await within(canvasElement).findByRole('list', {
    name: t('score.ladderLabel'),
  });
  return { t, items: within(list).getAllByRole('listitem').reverse() };
}

export const Middle: Story = {
  play: async ({ canvasElement, globals }) => {
    const { t, items } = await rows(canvasElement, globals);

    expect(items).toHaveLength(8);
    expect(
      within(items[0]!).getByRole('img', { name: t('score.earnedTag') }),
    ).toBeTruthy();
    expect(items[1]!.textContent).toContain(t('score.ranks.2'));
    expect(items[1]!.textContent).toContain(t('score.youTag'));
    expect(items[2]!.textContent).toContain(t('score.toGo', { number: 7 }));
    expect(items[7]!.textContent).toContain(t('score.toGo', { number: 57 }));
  },
};

export const Start: Story = {
  args: { lessonCount: 0 },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const { t, items } = await rows(canvasElement, globals);

    expect(items[0]!.textContent).toContain(t('score.youTag'));
    expect(items[1]!.textContent).toContain(t('score.toGo', { number: 10 }));
  },
};

export const Top: Story = {
  args: { lessonCount: 75 },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const { t, items } = await rows(canvasElement, globals);

    expect(items[7]!.textContent).toContain(t('score.youTag'));
    expect(
      within(items[6]!).getByRole('img', { name: t('score.earnedTag') }),
    ).toBeTruthy();
  },
};
