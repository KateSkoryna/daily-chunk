import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, userEvent, within } from 'storybook/test';

import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText, type Translate } from '../../lib/story-text';
import { SegmentedTabs } from './SegmentedTabs';
import { segmentedTabsMeta } from './SegmentedTabs.meta';

type Option = { value: string; label: (t: Translate) => string };

const learningAndLearned: Option[] = [
  { value: 'learning', label: (t) => t('wordBank.statusLearning') },
  { value: 'learned', label: (t) => t('wordBank.statusLearned') },
];

const threeStatuses: Option[] = [
  { value: 'new', label: (t) => t('wordBank.statusNew') },
  ...learningAndLearned,
];

const longLabels: Option[] = [
  { value: 'learning', label: (t) => t('wordBank.longLearning') },
  { value: 'learned', label: (t) => t('wordBank.longLearned') },
];

function Demo({
  options,
  first,
  size,
}: {
  options: Option[];
  first: string;
  size?: 'default' | 'small';
}) {
  const [value, setValue] = useState(first);

  return (
    <View className="p-gutter">
      <WithText>
        {(t) => (
          <SegmentedTabs
            value={value}
            onValueChange={setValue}
            label={t('wordBank.statusLabel')}
            size={size}
          >
            {options.map((option) => (
              <SegmentedTabs.Tab key={option.value} value={option.value}>
                {option.label(t)}
              </SegmentedTabs.Tab>
            ))}
          </SegmentedTabs>
        )}
      </WithText>
    </View>
  );
}

const meta = {
  title: 'Components/SegmentedTabs',
  component: SegmentedTabs,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(segmentedTabsMeta) } },
    controls: { disable: true },
  },
  args: { value: '', onValueChange: () => {}, label: '', children: null },
} satisfies Meta<typeof SegmentedTabs>;

export default meta;

type Story = StoryObj<typeof SegmentedTabs>;

export const Default: Story = {
  render: () => <Demo options={learningAndLearned} first="learning" />,
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const list = await canvas.findByRole('tablist', {
      name: t('wordBank.statusLabel'),
    });
    const [learning, learned] = within(list).getAllByRole('tab');

    expect(learning).toHaveAttribute('aria-selected', 'true');
    expect(learned).toHaveAttribute('aria-selected', 'false');
    expect(
      toRem(learned!.getBoundingClientRect().height),
    ).toBeGreaterThanOrEqual(3);
    await userEvent.click(learned!);

    expect(learned).toHaveAttribute('aria-selected', 'true');
    expect(learning).toHaveAttribute('aria-selected', 'false');
  },
};

export const ThreeTabs: Story = {
  render: () => <Demo options={threeStatuses} first="learning" />,
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const list = await canvas.findByRole('tablist', {
      name: t('wordBank.statusLabel'),
    });
    const [firstTab, secondTab, thirdTab] = within(list).getAllByRole('tab');

    expect(firstTab).toHaveTextContent(t('wordBank.statusNew'));
    expect(secondTab).toHaveAttribute('aria-selected', 'true');

    secondTab!.focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(thirdTab).toHaveAttribute('aria-selected', 'true');
    expect(thirdTab).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');

    expect(firstTab).toHaveAttribute('aria-selected', 'true');
  },
};

export const LongLabels: Story = {
  render: () => <Demo options={longLabels} first="learned" />,
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const list = await canvas.findByRole('tablist', {
      name: t('wordBank.statusLabel'),
    });
    const tabs = within(list).getAllByRole('tab');
    const listBox = list.getBoundingClientRect();

    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    for (const tab of tabs) {
      expect(tab.getBoundingClientRect().right).toBeLessThanOrEqual(
        listBox.right,
      );
    }
    expect(tabs[0]!.scrollWidth).toBeLessThanOrEqual(tabs[0]!.clientWidth + 1);
  },
};

export const Small: Story = {
  render: () => <Demo options={threeStatuses} first="learning" size="small" />,
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const learned = await canvas.findByRole('tab', {
      name: t('wordBank.statusLearned'),
    });

    expect(learned.getAttribute('aria-selected')).toBe('false');
    await userEvent.click(learned);
    expect(learned.getAttribute('aria-selected')).toBe('true');
    expect(
      canvas
        .getByRole('tab', { name: t('wordBank.statusLearning') })
        .getAttribute('aria-selected'),
    ).toBe('false');
  },
};
