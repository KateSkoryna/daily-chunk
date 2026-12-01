import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { SectionContinue } from './SectionContinue';
import { sectionContinueMeta } from './SectionContinue.meta';

const meta = {
  title: 'Components/SectionContinue',
  component: SectionContinue,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(sectionContinueMeta) } },
    controls: { include: ['isReady', 'hasFailed'] },
  },
  argTypes: {
    isReady: {
      control: 'boolean',
      description: 'Whether the section is finished',
    },
    hasFailed: {
      control: 'boolean',
      description: 'Whether saving the section failed',
    },
  },
  args: { isReady: true, hasFailed: false, onContinue: fn() },
  render: (args) => (
    <View className="p-gutter">
      <SectionContinue {...args} />
    </View>
  ),
} satisfies Meta<typeof SectionContinue>;

export default meta;

type Story = StoryObj<typeof SectionContinue>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const button = await within(canvasElement).findByRole('button', {
      name: textFor(globals)('common.continue'),
    });
    await waitFor(async () => {
      await userEvent.click(button);
      expect(args.onContinue).toHaveBeenCalled();
    });
  },
};

export const Inactive: Story = {
  args: { isReady: false },
  play: async ({ canvasElement, globals }) => {
    expect(
      await within(canvasElement).findByRole('button', {
        name: textFor(globals)('common.continue'),
      }),
    ).toHaveAttribute('aria-disabled', 'true');
  },
};

export const SaveFailed: Story = {
  args: { hasFailed: true },
  play: async ({ canvasElement, globals }) => {
    expect(
      await within(canvasElement).findByText(
        textFor(globals)('lesson.somethingFailed'),
      ),
    ).toBeTruthy();
  },
};
