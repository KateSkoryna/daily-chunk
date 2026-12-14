import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { OptionList } from './OptionList';
import { optionListMeta } from './OptionList.meta';

const onSelect = fn();

function StatefulList({ newest, stage }: { newest: string; stage: string }) {
  const [value, setValue] = useState('newest');

  return (
    <OptionList
      accessibilityLabel={newest}
      options={[
        { value: 'newest', label: newest },
        { value: 'stage', label: stage },
      ]}
      value={value}
      onSelect={(next) => {
        setValue(next);
        onSelect(next);
      }}
    />
  );
}

const meta = {
  title: 'Components/OptionList',
  component: StatefulList,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(optionListMeta) } },
    controls: { disable: true },
  },
  args: { newest: '', stage: '' },
  render: () => (
    <View className="w-rail p-gutter">
      <WithText>
        {(t) => (
          <StatefulList
            newest={t('wordBank.sortNewest')}
            stage={t('wordBank.sortStage')}
          />
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof StatefulList>;

export default meta;

type Story = StoryObj<typeof StatefulList>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const newest = await canvas.findByRole('radio', {
      name: t('wordBank.sortNewest'),
    });
    const stage = canvas.getByRole('radio', { name: t('wordBank.sortStage') });

    expect(newest.getAttribute('aria-checked')).toBe('true');
    expect(toRem(stage.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
      3,
    );

    await userEvent.click(stage);
    expect(onSelect).toHaveBeenLastCalledWith('stage');
    expect(stage.getAttribute('aria-checked')).toBe('true');
    expect(newest.getAttribute('aria-checked')).toBe('false');
  },
};

export const LongLabels: Story = {
  render: () => (
    <View className="w-rail p-gutter">
      <WithText>
        {(t) => (
          <StatefulList
            newest={t('wordBank.longLearning')}
            stage={t('wordBank.longLearned')}
          />
        )}
      </WithText>
    </View>
  ),
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const list = await within(canvasElement).findByRole('radiogroup');

    expect(within(list).getByText(t('wordBank.longLearned'))).toBeTruthy();
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  },
};
