import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { Text } from '../ui/text';
import { LetterKeyboard } from './LetterKeyboard';
import { letterKeyboardMeta } from './LetterKeyboard.meta';

const meta = {
  title: 'Components/LetterKeyboard',
  component: LetterKeyboard,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(letterKeyboardMeta) } },
    controls: { disable: true },
  },
  args: { label: '', focusKey: '1', onKeyPress: fn(), onDismiss: fn() },
  render: (args) => (
    <View className="max-w-content p-gutter">
      <WithText>
        {(t) => (
          <>
            <LetterKeyboard {...args} label={t('crossword.keyboard')} />
            <Text variant="caption">{t('crossword.keyboard')}</Text>
          </>
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof LetterKeyboard>;

export default meta;

type Story = StoryObj<typeof LetterKeyboard>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const field = await within(canvasElement).findByLabelText(
      textFor(globals)('crossword.keyboard'),
    );

    await userEvent.type(field, 'aß1');
    expect(args.onKeyPress).toHaveBeenNthCalledWith(1, 'A');
    expect(args.onKeyPress).toHaveBeenNthCalledWith(2, 'ß');
    expect(args.onKeyPress).toHaveBeenCalledTimes(2);

    field.blur();
    await userEvent.keyboard('b');
    expect(args.onKeyPress).toHaveBeenCalledTimes(3);
    expect(args.onKeyPress).toHaveBeenLastCalledWith('B');

    await userEvent.keyboard('{Escape}');
    expect(args.onDismiss).toHaveBeenCalledTimes(1);
  },
};
