import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { Button } from './button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { popoverMeta } from './popover.meta';
import { Text } from './text';

const meta = {
  title: 'UI/Popover',
  component: PopoverContent,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(popoverMeta) } },
    controls: { disable: true },
  },
  args: { accessibilityLabel: '', children: null },
  render: () => (
    <View className="items-end p-gutter">
      <WithText>
        {(t) => (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="secondary" size="compact">
                <Text>{t('wordBank.sort')}</Text>
              </Button>
            </PopoverTrigger>
            <PopoverContent accessibilityLabel={t('wordBank.sort')}>
              <Text variant="ui">{t('wordBank.sortNewest')}</Text>
            </PopoverContent>
          </Popover>
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof PopoverContent>;

export default meta;

type Story = StoryObj<typeof PopoverContent>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const trigger = await within(canvasElement).findByRole('button', {
      name: t('wordBank.sort'),
    });
    const page = within(document.body);

    expect(page.queryByRole('dialog')).toBeNull();
    await userEvent.click(trigger);

    const panel = await page.findByRole('dialog', { name: t('wordBank.sort') });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(within(panel).getByText(t('wordBank.sortNewest'))).toBeTruthy();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull());
  },
};
