import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { AccountScreen, type AccountScreenProps } from './AccountScreen';
import { accountScreenMeta } from './AccountScreen.meta';

function AccountDemo({
  name,
  onNameChange,
  sex,
  onSexChange,
  level,
  onLevelChange,
  ...props
}: AccountScreenProps) {
  const [typedName, setTypedName] = useState(name);
  const [pickedSex, setSex] = useState(sex);
  const [pickedLevel, setLevel] = useState(level);

  return (
    <AccountScreen
      {...props}
      name={typedName}
      onNameChange={(next) => {
        setTypedName(next);
        onNameChange(next);
      }}
      sex={pickedSex}
      onSexChange={(next) => {
        setSex(next);
        onSexChange(next);
      }}
      level={pickedLevel}
      onLevelChange={(next) => {
        setLevel(next);
        onLevelChange(next);
      }}
    />
  );
}

const meta = {
  title: 'Screens/Account',
  component: AccountScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(accountScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    memberSince: '2026-10-05T10:00:00.000Z',
    lessonCount: 12,
    name: '',
    onNameChange: fn(),
    email: null,
    sex: 'unspecified',
    onSexChange: fn(),
    level: 'B2',
    onLevelChange: fn(),
  },
  render: (args) => (
    <View className="min-h-screen">
      <AccountDemo {...args} />
    </View>
  ),
} satisfies Meta<typeof AccountScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await canvas.findByRole('heading', { name: t('account.title') });
    expect(canvas.getByText(t('account.noName'))).toBeTruthy();
    expect(canvas.getByText(t('account.noEmail'))).toBeTruthy();
    expect(canvas.getByText(new RegExp(t('score.ranks.2')))).toBeTruthy();
  },
};

export const NameTyped: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.type(
      await canvas.findByRole('textbox', { name: t('account.nameTitle') }),
      'Kate',
    );

    expect(args.onNameChange).toHaveBeenLastCalledWith('Kate');
    expect(canvas.getAllByText('Kate').length).toBeGreaterThan(0);
  },
};

export const NameAndEmailSet: Story = {
  args: { name: 'Kate', email: 'kate@example.com' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(await canvas.findByText('kate@example.com')).toBeTruthy();
    expect(canvas.getByText('K')).toBeTruthy();
  },
};

export const SexPicked: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await canvas.findByRole('button', {
        name: t('account.sexLabel', { value: t('account.sex.unspecified') }),
      }),
    );
    await userEvent.click(
      await page.findByRole('radio', { name: t('account.sex.female') }),
    );

    expect(args.onSexChange).toHaveBeenCalledWith('female');
  },
};

export const LevelPicked: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await canvas.findByRole('button', {
        name: t('account.levelLabel', { value: 'B2' }),
      }),
    );
    await userEvent.click(await page.findByRole('radio', { name: 'C1' }));

    expect(args.onLevelChange).toHaveBeenCalledWith('C1');
    await waitFor(() => expect(page.queryByRole('radio')).toBeNull());
    expect(
      canvas.getByRole('button', {
        name: t('account.levelLabel', { value: 'C1' }),
      }),
    ).toBeTruthy();
  },
};

export const DiverseSexPicked: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await canvas.findByRole('button', {
        name: t('account.sexLabel', { value: t('account.sex.unspecified') }),
      }),
    );

    expect(await page.findAllByRole('radio')).toHaveLength(3);
    await userEvent.click(
      await page.findByRole('radio', { name: t('account.sex.diverse') }),
    );

    expect(args.onSexChange).toHaveBeenCalledWith('diverse');
  },
};
