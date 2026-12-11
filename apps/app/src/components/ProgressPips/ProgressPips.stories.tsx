import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { ProgressPips } from './ProgressPips';
import { progressPipsMeta } from './ProgressPips.meta';

const meta = {
  title: 'Components/ProgressPips',
  component: ProgressPips,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(progressPipsMeta) } },
    controls: { include: ['value'] },
  },
  args: { value: 3, label: '' },
  argTypes: {
    value: {
      control: { type: 'number', min: 0, max: 5 },
      description: 'How many pips are filled, from 0 to 5.',
    },
  },
  render: (args) => (
    <View className="p-gutter">
      <WithText>
        {(t) => (
          <ProgressPips
            {...args}
            label={t('wordBank.stage', { stage: args.value })}
          />
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof ProgressPips>;

export default meta;

type Story = StoryObj<typeof ProgressPips>;

function colourOf(canvasElement: HTMLElement, className: string) {
  const probe = document.createElement('div');
  probe.className = className;
  canvasElement.appendChild(probe);
  const { backgroundColor } = getComputedStyle(probe);
  probe.remove();

  return backgroundColor;
}

async function pipColours(
  canvasElement: HTMLElement,
  globals: Record<string, unknown>,
  stage: number,
) {
  const t = textFor(globals);
  const picture = await within(canvasElement).findByRole('img', {
    name: t('wordBank.stage', { stage }),
  });

  return Array.from(picture.children).map(
    (pip) => getComputedStyle(pip).backgroundColor,
  );
}

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const colours = await pipColours(canvasElement, globals, 3);
    const filled = colourOf(canvasElement, 'bg-success');
    const dim = colourOf(canvasElement, 'bg-popover');

    expect(colours).toEqual([filled, filled, filled, dim, dim]);
  },
};

export const Empty: Story = {
  args: { value: 0 },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const colours = await pipColours(canvasElement, globals, 0);
    const dim = colourOf(canvasElement, 'bg-popover');

    expect(colours).toEqual([dim, dim, dim, dim, dim]);
  },
};

export const Full: Story = {
  args: { value: 5 },
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement, globals }) => {
    const colours = await pipColours(canvasElement, globals, 5);
    const filled = colourOf(canvasElement, 'bg-success');

    expect(colours).toEqual([filled, filled, filled, filled, filled]);
  },
};
