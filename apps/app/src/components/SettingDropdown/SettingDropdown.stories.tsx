import { useTranslation } from '@daily-chunk/i18n';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { OptionList } from '../OptionList/OptionList';
import { SettingDropdown, type SettingDropdownProps } from './SettingDropdown';
import { settingDropdownMeta } from './SettingDropdown.meta';

const choices = ['A1', 'A2', 'B1', 'B2'];

function LevelDropdown(args: SettingDropdownProps) {
  const { t } = useTranslation();
  const [value, setValue] = useState('B1');

  return (
    <View className="items-start p-gutter">
      <SettingDropdown
        {...args}
        value={value}
        accessibilityLabel={t('account.levelLabel', { value })}
        menuLabel={t('account.levelTitle')}
      >
        {(closeMenu) => (
          <OptionList
            accessibilityLabel={t('account.levelTitle')}
            options={choices.map((choice) => ({
              value: choice,
              label: choice,
            }))}
            value={value}
            onSelect={(picked) => {
              setValue(picked);
              closeMenu();
            }}
          />
        )}
      </SettingDropdown>
    </View>
  );
}

const meta = {
  title: 'Components/SettingDropdown',
  component: SettingDropdown,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(settingDropdownMeta) } },
    controls: { disable: true },
  },
  args: {
    value: 'B1',
    accessibilityLabel: '',
    menuLabel: '',
    children: () => null,
  },
  render: (args) => <LevelDropdown {...args} />,
} satisfies Meta<typeof SettingDropdown>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await canvas.findByRole('button', {
        name: t('account.levelLabel', { value: 'B1' }),
      }),
    );
    await userEvent.click(await page.findByRole('radio', { name: 'A2' }));

    await waitFor(() => expect(page.queryByRole('radio')).toBeNull());
    expect(
      canvas.getByRole('button', {
        name: t('account.levelLabel', { value: 'A2' }),
      }),
    ).toBeTruthy();
  },
};
