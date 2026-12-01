import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { BlockWord } from './BlockWord';
import { blockCount } from './block-letters';
import { blockWordMeta } from './BlockWord.meta';

const meta = {
  title: 'Components/BlockWord',
  component: BlockWord,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(blockWordMeta) } },
    controls: { include: ['isLanded', 'isLeaving'] },
  },
  args: {
    isLanded: true,
    isLeaving: false,
    isMotionReduced: true,
    isDisabled: false,
    label: '',
    hint: '',
    onPress: fn(),
  },
  render: (args) => (
    <View className="p-gutter">
      <WithText>
        {(t) => (
          <BlockWord
            {...args}
            label={t('sectionDone.drop')}
            hint={t('sectionDone.hint')}
          />
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof BlockWord>;

export default meta;

type Story = StoryObj<typeof BlockWord>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const canvas = within(canvasElement);
    const word = await canvas.findByRole('button', {
      name: textFor(globals)('sectionDone.drop'),
    });

    expect(canvas.getAllByTestId('block')).toHaveLength(blockCount);
    for (const block of canvas.getAllByTestId('block')) {
      const { width, height } = block.getBoundingClientRect();
      expect(width).toBeGreaterThan(8);
      expect(Math.abs(width - height)).toBeLessThan(1);
    }
    await userEvent.click(word);
    expect(args.onPress).toHaveBeenCalledTimes(1);
  },
};

export const Building: Story = {
  args: { isLanded: false, isMotionReduced: false },
  play: async ({ canvasElement, globals }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(textFor(globals)('sectionDone.hint')),
    ).toBeTruthy();
  },
};
