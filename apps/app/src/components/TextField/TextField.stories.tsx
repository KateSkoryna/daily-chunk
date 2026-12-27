import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { TextField, type TextFieldProps } from './TextField';
import { textFieldMeta } from './TextField.meta';

function TextFieldDemo(props: TextFieldProps) {
  const [value, setValue] = useState(props.value);

  return (
    <View className="w-56 p-gutter">
      <TextField {...props} value={value} onChangeText={setValue} />
    </View>
  );
}

const meta = {
  title: 'Components/TextField',
  component: TextField,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(textFieldMeta) } },
    controls: { include: ['value', 'placeholder'] },
  },
  args: {
    value: '',
    placeholder: 'Your name',
    accessibilityLabel: 'Name',
  },
  argTypes: {
    value: { control: 'text', description: 'The text in the field.' },
    placeholder: { control: 'text', description: 'Hint shown while empty.' },
    accessibilityLabel: { description: 'The accessible name of the field.' },
  },
  render: (args) => <TextFieldDemo {...args} />,
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const field = await within(canvasElement).findByRole('textbox', {
      name: args.accessibilityLabel,
    });

    await userEvent.type(field, 'Kate');

    expect((field as HTMLInputElement).value).toBe('Kate');
  },
};

export const Filled: Story = {
  args: { value: 'Kateryna' },
  play: async ({ canvasElement, args }) => {
    const field = await within(canvasElement).findByRole('textbox', {
      name: args.accessibilityLabel,
    });

    expect((field as HTMLInputElement).value).toBe('Kateryna');
  },
};
