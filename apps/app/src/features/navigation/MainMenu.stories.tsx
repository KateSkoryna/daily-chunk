import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { MainMenu } from './MainMenu';
import { mainMenuMeta } from './MainMenu.meta';
import { useMenu } from './menu-context';

function OpenButton() {
  const { openMenu } = useMenu();

  return (
    <Button onPress={openMenu}>
      <Text>Menu</Text>
    </Button>
  );
}

const meta = {
  title: 'Components/MainMenu',
  component: MainMenu,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(mainMenuMeta) } },
    controls: { disable: true },
  },
  args: { onSelect: fn(), children: <OpenButton /> },
} satisfies Meta<typeof MainMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const page = within(document.body);

    await userEvent.click(
      await within(canvasElement).findByRole('button', { name: 'Menu' }),
    );
    await userEvent.click(
      await page.findByRole('link', { name: t('menu.wordBank') }),
    );

    expect(args.onSelect).toHaveBeenLastCalledWith('/word-bank');
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull());
  },
};

export const WithProfileAndVersion: Story = {
  args: {
    profile: { initial: 'K', name: 'Kate', status: 'Rookie' },
    badges: { review: '1', boss: '2' },
    versionLabel: 'Version 1.0.0',
  },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const page = within(document.body);

    await userEvent.click(
      await within(canvasElement).findByRole('button', { name: 'Menu' }),
    );
    const menu = await page.findByRole('navigation');

    expect(
      within(menu).getByRole('link', { name: `${t('menu.review')}, 1` }),
    ).toBeTruthy();
    expect(
      within(menu).getByRole('link', { name: `${t('menu.boss')}, 2` }),
    ).toBeTruthy();
    expect(within(menu).getByText('Version 1.0.0')).toBeTruthy();

    await userEvent.click(
      within(menu).getByRole('link', { name: 'Kate, Rookie' }),
    );
    expect(args.onSelect).toHaveBeenLastCalledWith('/account');
    await waitFor(() => expect(page.queryByRole('navigation')).toBeNull());
  },
};
