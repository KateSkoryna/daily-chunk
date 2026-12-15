import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { PlaceholderScreen } from './PlaceholderScreen';
import { placeholderScreenMeta } from './PlaceholderScreen.meta';

const meta = {
  title: 'Screens/Placeholder',
  component: PlaceholderScreen,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(placeholderScreenMeta) } },
    controls: { disable: true },
  },
  args: { title: '' },
  render: () => (
    <WithText>{(t) => <PlaceholderScreen title={t('nav.lessons')} />}</WithText>
  ),
} satisfies Meta<typeof PlaceholderScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: t('nav.lessons') }),
    ).toBeTruthy();
    expect(canvas.getByText(t('placeholder.comingSoon'))).toBeTruthy();
  },
};
