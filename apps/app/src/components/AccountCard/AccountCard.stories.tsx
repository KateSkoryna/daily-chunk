import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { AccountCard } from './AccountCard';
import { accountCardMeta } from './AccountCard.meta';

const meta = {
  title: 'Components/AccountCard',
  component: AccountCard,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(accountCardMeta) } },
    controls: { include: ['initial', 'name', 'detail', 'status'] },
  },
  args: {
    initial: 'G',
    name: 'Kate',
    detail: 'kate@example.com',
    status: 'Rank · since Oct 2026',
  },
  argTypes: {
    initial: { control: 'text', description: 'One letter for the avatar.' },
    name: { control: 'text', description: 'The name of the person.' },
    detail: { control: 'text', description: 'A line under the name.' },
    status: { control: 'text', description: 'The yellow status line.' },
  },
  render: (args) => (
    <View className="p-gutter">
      <AccountCard {...args} />
    </View>
  ),
} satisfies Meta<typeof AccountCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    expect(await canvas.findByText(args.name)).toBeTruthy();
    expect(canvas.getByText(args.detail)).toBeTruthy();
    expect(canvas.getByText(args.status)).toBeTruthy();
  },
};

export const LongText: Story = {
  args: {
    detail:
      'A very long line that tells how the data is stored and must wrap inside the card',
    status: 'Texas Ranger, an even longer rank name · since October 2026',
  },
  decorators: [
    (Story) => (
      <View className="w-72">
        <Story />
      </View>
    ),
  ],
  play: async ({ canvasElement, args }) => {
    expect(await within(canvasElement).findByText(args.status)).toBeTruthy();
  },
};

export const Translated: Story = {
  args: { initial: '', name: '', detail: '', status: '' },
  render: (args, { globals }) => {
    const t = textFor(globals);

    return (
      <View className="p-gutter">
        <AccountCard
          {...args}
          initial={t('account.noInitial')}
          name={t('account.noName')}
          detail={t('account.noEmail')}
          status={t('account.status', {
            rank: t('score.ranks.1'),
            since: 'Oct 2026',
          })}
        />
      </View>
    );
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);

    expect(
      await within(canvasElement).findByText(t('account.noName')),
    ).toBeTruthy();
  },
};
