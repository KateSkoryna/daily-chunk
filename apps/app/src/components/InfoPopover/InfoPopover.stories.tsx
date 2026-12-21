import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { InfoPopover } from './InfoPopover';
import { infoPopoverMeta } from './InfoPopover.meta';

const meta = {
  title: 'Components/InfoPopover',
  component: InfoPopover,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(infoPopoverMeta) } },
    controls: { disable: true },
  },
  args: { label: '', children: null },
  render: () => (
    <View className="items-end p-gutter">
      <WithText>
        {(t) => (
          <InfoPopover
            label={t('stats.infoLabel', { title: t('stats.successTitle') })}
          >
            {t('stats.info.success')}
          </InfoPopover>
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof InfoPopover>;

export default meta;

type Story = StoryObj<typeof InfoPopover>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const label = t('stats.infoLabel', { title: t('stats.successTitle') });
    const button = await within(canvasElement).findByRole('button', {
      name: label,
    });

    await userEvent.click(button);

    await waitFor(() =>
      expect(
        within(document.body).getByText(t('stats.info.success')),
      ).toBeTruthy(),
    );
  },
};

export const Closed: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const label = t('stats.infoLabel', { title: t('stats.successTitle') });
    const button = await within(canvasElement).findByRole('button', {
      name: label,
    });

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(
      within(document.body).queryByText(t('stats.info.success')),
    ).toBeNull();
  },
};
