import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { DropdownButton } from './DropdownButton';
import { dropdownButtonMeta } from './DropdownButton.meta';

const meta = {
  title: 'Components/DropdownButton',
  component: DropdownButton,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(dropdownButtonMeta) } },
    controls: { include: ['value'] },
  },
  args: {
    value: '08:30',
    accessibilityLabel: '',
    onPress: fn(),
  },
  argTypes: {
    value: { control: 'text', description: 'The current choice.' },
    accessibilityLabel: {
      description: 'The setting name and its value, already translated.',
    },
  },
  render: (args, { globals }) => (
    <View className="items-start p-gutter">
      <DropdownButton
        {...args}
        accessibilityLabel={textFor(globals)('settings.digestTime', {
          time: args.value,
        })}
      />
    </View>
  ),
} satisfies Meta<typeof DropdownButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const button = await within(canvasElement).findByRole('button', {
      name: t('settings.digestTime', { time: '08:30' }),
    });

    await userEvent.click(button);
    expect(args.onPress).toHaveBeenCalled();
  },
};

export const LongValue: Story = {
  decorators: [
    (Story, { globals }) => {
      const t = textFor(globals);

      return (
        <View className="w-32">
          <Story
            args={{
              value: t('settings.checksPerDay.3'),
              accessibilityLabel: t('settings.checksLabel', {
                value: t('settings.checksPerDay.3'),
              }),
            }}
          />
        </View>
      );
    },
  ],
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);

    expect(
      await within(canvasElement).findByRole('button', {
        name: new RegExp(t('settings.checksPerDay.3')),
      }),
    ).toBeTruthy();
  },
};
