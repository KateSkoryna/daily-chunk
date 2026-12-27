import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { SettingText } from './SettingText';
import { settingTextMeta } from './SettingText.meta';

const meta = {
  title: 'Components/SettingText',
  component: SettingText,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(settingTextMeta) } },
    controls: { include: ['title', 'hint'] },
  },
  args: {
    title: 'Daily goal',
    hint: 'New words a day',
  },
  argTypes: {
    title: { control: 'text', description: 'The name of the setting.' },
    hint: { control: 'text', description: 'One short explanation.' },
  },
  render: (args) => (
    <View className="p-gutter">
      <SettingText {...args} />
    </View>
  ),
} satisfies Meta<typeof SettingText>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    expect(await canvas.findByText(args.title)).toBeTruthy();
    expect(canvas.getByText(args.hint)).toBeTruthy();
  },
};

export const LongHint: Story = {
  args: {
    hint: 'A longer explanation that has to wrap onto a second line in a narrow row',
  },
  decorators: [
    (Story) => (
      <View className="w-48">
        <Story />
      </View>
    ),
  ],
  play: async ({ canvasElement, args }) => {
    expect(await within(canvasElement).findByText(args.hint)).toBeTruthy();
  },
};
