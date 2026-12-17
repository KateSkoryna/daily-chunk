import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { Lives } from './Lives';
import { livesMeta } from './Lives.meta';

const meta = {
  title: 'Components/Lives',
  component: Lives,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(livesMeta) } },
    controls: { include: ['total', 'left'] },
  },
  argTypes: {
    total: {
      control: { type: 'number', min: 1, max: 5 },
      description: 'How many lives the round starts with',
    },
    left: {
      control: { type: 'number', min: 0, max: 5 },
      description: 'How many lives are left',
    },
  },
  args: { total: 3, left: 3, label: '' },
  render: (args) => (
    <WithText>
      {(t) => (
        <Lives
          {...args}
          label={t('boss.lives', { left: args.left, total: args.total })}
        />
      )}
    </WithText>
  ),
} satisfies Meta<typeof Lives>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);

    expect(
      await within(canvasElement).findByRole('img', {
        name: t('boss.lives', { left: 3, total: 3 }),
      }),
    ).toBeTruthy();
  },
};

export const OneLost: Story = {
  args: { left: 2 },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);

    expect(
      await within(canvasElement).findByRole('img', {
        name: t('boss.lives', { left: 2, total: 3 }),
      }),
    ).toBeTruthy();
  },
};

export const NoneLeft: Story = {
  args: { left: 0 },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);

    expect(
      await within(canvasElement).findByRole('img', {
        name: t('boss.lives', { left: 0, total: 3 }),
      }),
    ).toBeTruthy();
  },
};
