import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { TaskNavigator } from './TaskNavigator';
import { taskNavigatorMeta } from './TaskNavigator.meta';

const meta = {
  title: 'Components/TaskNavigator',
  component: TaskNavigator,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(taskNavigatorMeta) } },
    controls: { include: ['canGoBack', 'canGoOn'] },
  },
  argTypes: {
    canGoBack: { control: 'boolean', description: 'Whether Previous works' },
    canGoOn: { control: 'boolean', description: 'Whether Next works' },
  },
  args: { canGoBack: true, canGoOn: true, onPrevious: fn(), onNext: fn() },
  render: (args) => (
    <View className="p-gutter">
      <TaskNavigator {...args} />
    </View>
  ),
} satisfies Meta<typeof TaskNavigator>;

export default meta;

type Story = StoryObj<typeof TaskNavigator>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole('button', { name: t('lesson.previousTask') }),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: t('lesson.nextTask') }),
    );
    expect(args.onPrevious).toHaveBeenCalledTimes(1);
    expect(args.onNext).toHaveBeenCalledTimes(1);
  },
};

export const Disabled: Story = {
  args: { canGoBack: false, canGoOn: false },
  play: async ({ canvasElement }) => {
    for (const button of await within(canvasElement).findAllByRole('button')) {
      expect(button).toHaveAttribute('aria-disabled', 'true');
    }
  },
};

export const NarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvasElement }) => {
    const boxes = (await within(canvasElement).findAllByRole('button')).map(
      (button) => button.getBoundingClientRect(),
    );
    const firstRow = boxes.filter(({ top }) => top === boxes[0]!.top);
    const left = firstRow[0]!.left;
    const right = canvasElement.clientWidth - firstRow.at(-1)!.right;

    expect(Math.abs(left - right)).toBeLessThan(2);
    expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth,
    );
  },
};
