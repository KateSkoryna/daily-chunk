import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { Switch, type SwitchProps } from './switch';
import { switchMeta } from './switch.meta';

function SwitchDemo({ checked: initial, disabled }: SwitchProps) {
  const [checked, setChecked] = useState(initial);

  return (
    <View className="items-start p-gutter">
      <WithText>
        {(t) => (
          <Switch
            checked={checked}
            onCheckedChange={setChecked}
            disabled={disabled}
            label={t('settings.wordOfTheMoment')}
          />
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Components/Switch',
  component: Switch,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(switchMeta) } },
    controls: { include: ['checked', 'disabled'] },
  },
  args: {
    checked: false,
    onCheckedChange: () => {},
    label: '',
    disabled: false,
  },
  argTypes: {
    disabled: {
      control: 'boolean',
      description: 'Turns the control off for input and dims it.',
    },
    checked: { control: 'boolean', description: 'Whether the setting is on.' },
    onCheckedChange: { description: 'Called with the new value.' },
    label: { description: 'The accessible name, already translated.' },
  },
  render: (args) => <SwitchDemo key={String(args.checked)} {...args} />,
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof Switch>;

async function findSwitch(canvasElement: HTMLElement, name: string) {
  return within(canvasElement).findByRole('switch', { name });
}

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const control = await findSwitch(
      canvasElement,
      t('settings.wordOfTheMoment'),
    );

    expect(control.getAttribute('aria-checked')).toBe('false');
    await userEvent.click(control);
    expect(control.getAttribute('aria-checked')).toBe('true');
  },
};

export const On: Story = {
  args: { checked: true },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const control = await findSwitch(
      canvasElement,
      t('settings.wordOfTheMoment'),
    );

    expect(control.getAttribute('aria-checked')).toBe('true');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const control = await findSwitch(
      canvasElement,
      t('settings.wordOfTheMoment'),
    );

    await userEvent.click(control, { pointerEventsCheck: 0 });
    expect(control.getAttribute('aria-checked')).toBe('false');
  },
};
