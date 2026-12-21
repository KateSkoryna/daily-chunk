import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { Text } from '../ui/text';
import { Panel } from './Panel';
import { panelMeta } from './Panel.meta';

const meta = {
  title: 'Components/Panel',
  component: Panel,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(panelMeta) } },
    controls: { include: ['title'] },
  },
  args: {
    title: 'Words learned',
    trailing: <Text variant="ui">25 this week</Text>,
    children: null,
  },
  argTypes: {
    title: { control: 'text', description: 'The pink section label.' },
    trailing: {
      control: false,
      description: 'Small content on the right of the label.',
    },
  },
  render: (args) => (
    <View className="p-gutter">
      <Panel {...args}>
        <Text variant="body-sm">Whatever goes inside the card.</Text>
      </Panel>
    </View>
  ),
} satisfies Meta<typeof Panel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: 'Words learned' }),
    ).toBeTruthy();
    expect(canvas.getByText('25 this week')).toBeTruthy();
    expect(canvas.getByText('Whatever goes inside the card.')).toBeTruthy();
  },
};

export const WithoutTrailing: Story = {
  args: { trailing: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: 'Words learned' }),
    ).toBeTruthy();
    expect(canvas.queryByText('25 this week')).toBeNull();
  },
};
