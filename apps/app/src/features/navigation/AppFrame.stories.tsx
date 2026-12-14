import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Text } from '../../components/ui/text';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { AppFrame } from './AppFrame';
import { appFrameMeta } from './AppFrame.meta';

const onOpenMenu = fn();

const meta = {
  title: 'Components/AppFrame',
  component: AppFrame,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(appFrameMeta) } },
    controls: { disable: true },
  },
  args: {
    header: { stats: { xp: 1240, streak: 6 }, onOpenMenu },
    hasTabBar: true,
    activeTab: 'index',
    onSelectTab: fn(),
    children: (
      <Text variant="body" className="p-gutter">
        Bahnhof
      </Text>
    ),
  },
  render: (args) => (
    <View className="min-h-screen">
      <AppFrame {...args} />
    </View>
  ),
} satisfies Meta<typeof AppFrame>;

export default meta;

type Story = StoryObj<typeof meta>;

const selectedTabs = (tabs: HTMLElement[]) =>
  tabs.filter((tab) => tab.getAttribute('aria-selected') === 'true').length;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText('1240')).toBeTruthy();
    expect(selectedTabs(canvas.getAllByRole('tab'))).toBe(1);

    await userEvent.click(canvas.getByRole('button', { name: t('nav.menu') }));
    expect(onOpenMenu).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('tab', { name: t('nav.lessons') }));
    expect(args.onSelectTab).toHaveBeenLastCalledWith('lessons');
  },
};

export const PageOutsideTheTabs: Story = {
  args: { activeTab: undefined },
  play: async ({ canvasElement }) => {
    const tabs = await within(canvasElement).findAllByRole('tab');

    expect(tabs).toHaveLength(4);
    expect(selectedTabs(tabs)).toBe(0);
  },
};

export const PageWithItsOwnHeader: Story = {
  args: { header: undefined, activeTab: undefined },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findAllByRole('tab')).toHaveLength(4);
    expect(canvas.queryByRole('button', { name: t('nav.menu') })).toBeNull();
  },
};
