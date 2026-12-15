import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { CheckList } from './CheckList';
import { checkListMeta } from './CheckList.meta';

const onCheckedChange = fn();

function StatefulList({ labels }: { labels: string[] }) {
  const [checked, setChecked] = useState<string[]>([]);

  return (
    <CheckList accessibilityLabel={labels.join(', ')}>
      {labels.map((label) => (
        <CheckList.Row
          key={label}
          label={label}
          isChecked={checked.includes(label)}
          onCheckedChange={(isChecked) => {
            setChecked((current) =>
              isChecked
                ? [...current, label]
                : current.filter((other) => other !== label),
            );
            onCheckedChange(label, isChecked);
          }}
        />
      ))}
    </CheckList>
  );
}

const meta = {
  title: 'Components/CheckList',
  component: StatefulList,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(checkListMeta) } },
    controls: { disable: true },
  },
  args: { labels: [] },
  render: () => (
    <View className="w-rail p-gutter">
      <WithText>
        {(t) => (
          <StatefulList
            labels={[
              t('partOfSpeech.long.noun'),
              t('partOfSpeech.long.verb'),
              t('partOfSpeech.long.preposition'),
            ]}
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
    const noun = await canvas.findByRole('checkbox', {
      name: t('partOfSpeech.long.noun'),
    });
    const verb = canvas.getByRole('checkbox', {
      name: t('partOfSpeech.long.verb'),
    });

    expect(noun.getAttribute('aria-checked')).toBe('false');
    expect(toRem(noun.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
      3,
    );

    await userEvent.click(noun);
    await userEvent.click(verb);
    expect(noun.getAttribute('aria-checked')).toBe('true');
    expect(verb.getAttribute('aria-checked')).toBe('true');

    await userEvent.click(noun);
    expect(onCheckedChange).toHaveBeenLastCalledWith(
      t('partOfSpeech.long.noun'),
      false,
    );
    expect(noun.getAttribute('aria-checked')).toBe('false');
    expect(verb.getAttribute('aria-checked')).toBe('true');

    noun.focus();
    await userEvent.keyboard(' ');
    expect(noun.getAttribute('aria-checked')).toBe('true');
  },
};

export const Subcategory: Story = {
  render: () => (
    <View className="w-rail p-2">
      <WithText>
        {(t) => (
          <CheckList accessibilityLabel={t('wordBank.typeLabel')}>
            <CheckList.Row
              label={t('partOfSpeech.long.noun')}
              isChecked={false}
              onCheckedChange={onCheckedChange}
            />
            <CheckList.Sub accessibilityLabel={t('wordBank.filterLabel')}>
              <CheckList.Row
                label={t('wordBank.gender.plural')}
                isChecked={false}
                onCheckedChange={onCheckedChange}
                isDisabled
              />
            </CheckList.Sub>
          </CheckList>
        )}
      </WithText>
    </View>
  ),
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const noun = await canvas.findByRole('checkbox', {
      name: t('partOfSpeech.long.noun'),
    });
    const plural = canvas.getByRole('checkbox', {
      name: t('wordBank.gender.plural'),
    });
    const leftOfBox = (row: HTMLElement) =>
      row.lastElementChild!.previousElementSibling!.getBoundingClientRect()
        .left;

    expect(plural.getAttribute('aria-disabled')).toBe('true');
    expect(leftOfBox(plural)).toBeGreaterThan(leftOfBox(noun));
    expect(plural.scrollWidth).toBeLessThanOrEqual(plural.clientWidth);

    onCheckedChange.mockClear();
    await userEvent.click(plural, { pointerEventsCheck: 0 });
    expect(onCheckedChange).not.toHaveBeenCalled();
  },
};
