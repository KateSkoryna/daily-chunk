import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { RankStar } from './RankStar';
import { rankStarMeta } from './RankStar.meta';

const meta = {
  title: 'Components/RankStar',
  component: RankStar,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(rankStarMeta) } },
    controls: { include: ['numeral'] },
  },
  args: { numeral: 'II', accessibilityLabel: '' },
  argTypes: {
    numeral: {
      control: 'select',
      options: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'],
      description: 'The rank as a Roman numeral.',
    },
  },
  render: (args) => (
    <View className="p-gutter">
      <WithText>
        {(t) => (
          <RankStar
            {...args}
            accessibilityLabel={t('score.rankStarLabel', { rank: 2 })}
          />
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof RankStar>;

export default meta;

type Story = StoryObj<typeof RankStar>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const star = await within(canvasElement).findByRole('img', {
      name: t('score.rankStarLabel', { rank: 2 }),
    });

    expect(star.textContent).toBe('II');
  },
};

export const LongNumeral: Story = {
  args: { numeral: 'VIII' },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const star = await within(canvasElement).findByRole('img');
    const numeral = within(star).getByText('VIII');

    expect(numeral.getBoundingClientRect().width).toBeLessThan(
      star.getBoundingClientRect().width,
    );
  },
};
