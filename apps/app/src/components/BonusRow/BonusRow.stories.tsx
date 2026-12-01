import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { BonusRow } from './BonusRow';
import { bonusRowMeta } from './BonusRow.meta';

const meta = {
  title: 'Components/BonusRow',
  component: BonusRow,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(bonusRowMeta) } },
    controls: { include: ['tone', 'value'] },
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['default', 'streak'],
      description: 'streak draws the row in the ring colour',
    },
    value: { control: 'text', description: 'The XP of the bonus' },
  },
  args: { label: '', value: '+100' },
  render: (args) => (
    <View className="p-gutter">
      <WithText>
        {(t) => (
          <BonusRow
            {...args}
            label={
              args.tone === 'streak'
                ? t('sectionDone.streak', { days: 7 })
                : t('sectionDone.lessonFinished')
            }
          />
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof BonusRow>;

export default meta;

type Story = StoryObj<typeof BonusRow>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(textFor(globals)('sectionDone.lessonFinished')),
    ).toBeTruthy();
    expect(canvas.getByText('+100')).toBeTruthy();
  },
};

export const Streak: Story = {
  args: { tone: 'streak', value: '+60' },
  play: async ({ canvasElement, globals }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(
        textFor(globals)('sectionDone.streak', { days: 7 }),
      ),
    ).toBeTruthy();
    expect(canvas.getByText('+60')).toBeTruthy();
  },
};
