import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { LogoWordmark } from './LogoWordmark';
import { logoWordmarkMeta } from './LogoWordmark.meta';

const meta = {
  title: 'Components/LogoWordmark',
  component: LogoWordmark,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(logoWordmarkMeta) } },
    controls: { disable: true },
  },
  render: () => (
    <View className="items-center p-gutter">
      <LogoWordmark />
    </View>
  ),
} satisfies Meta<typeof LogoWordmark>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    const mark = await canvas.findByRole('img', { name: t('app.name') });
    const first = canvas.getAllByText(t('app.nameFirst')).at(-1)!;
    const last = canvas.getAllByText(t('app.nameLast')).at(-1)!;

    expect(mark).toBeTruthy();
    expect(first.getBoundingClientRect().right).toBeLessThan(
      last.getBoundingClientRect().left,
    );
  },
};
