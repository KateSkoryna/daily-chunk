import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { WordBankToolbar, type WordBankToolbarProps } from './WordBankToolbar';
import { wordBankToolbarMeta } from './WordBankToolbar.meta';

function ControlledToolbar({
  filter,
  onFilterChange,
  sort,
  onSortChange,
  ...props
}: WordBankToolbarProps) {
  const [currentFilter, setCurrentFilter] = useState(filter);
  const [currentSort, setCurrentSort] = useState(sort);

  return (
    <WordBankToolbar
      {...props}
      filter={currentFilter}
      onFilterChange={(next) => {
        setCurrentFilter(next);
        onFilterChange(next);
      }}
      sort={currentSort}
      onSortChange={(next) => {
        setCurrentSort(next);
        onSortChange(next);
      }}
    />
  );
}

const meta = {
  title: 'Screens/WordBank toolbar',
  component: WordBankToolbar,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(wordBankToolbarMeta) } },
    controls: { disable: true },
  },
  args: {
    filter: {
      status: 'all',
      selectedPartsOfSpeech: [],
      genders: [],
      search: '',
    },
    onFilterChange: fn(),
    sort: 'newest',
    onSortChange: fn(),
  },
  render: (args) => (
    <View className="p-gutter">
      <ControlledToolbar {...args} />
    </View>
  ),
} satisfies Meta<typeof WordBankToolbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const sort = await canvas.findByRole('button', {
      name: t('wordBank.sort'),
    });
    const filter = canvas.getByRole('button', { name: t('wordBank.filter') });

    expect(sort.getAttribute('aria-expanded')).toBe('false');
    expect(filter.getAttribute('aria-expanded')).toBe('false');
    expect(canvas.queryByRole('radio')).toBeNull();
    expect(filter.getBoundingClientRect().left).toBeGreaterThan(
      sort.getBoundingClientRect().left,
    );
  },
};

export const SortOpen: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(document.body);

    await userEvent.click(
      await canvas.findByRole('button', { name: t('wordBank.sort') }),
    );
    expect(
      (
        await page.findByRole('radio', { name: t('wordBank.sortNewest') })
      ).getAttribute('aria-checked'),
    ).toBe('true');

    await userEvent.click(
      page.getByRole('radio', { name: t('wordBank.sortStage') }),
    );
    expect(args.onSortChange).toHaveBeenLastCalledWith('stage');
    await waitFor(() => expect(page.queryByRole('radio')).toBeNull());
  },
};

export const NounsByGender: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(document.body);
    const checkbox = (name: string) => page.getByRole('checkbox', { name });
    const masculine = () => checkbox(t('wordBank.gender.masc'));
    const isOff = () => masculine().getAttribute('aria-disabled') === 'true';

    await userEvent.click(
      await canvas.findByRole('button', { name: t('wordBank.filter') }),
    );
    expect(await page.findAllByRole('checkbox')).toHaveLength(16);
    expect(isOff()).toBe(true);

    await userEvent.click(checkbox(t('partOfSpeech.long.noun')));
    expect(isOff()).toBe(false);
    await userEvent.click(masculine());
    await userEvent.click(checkbox(t('wordBank.gender.plural')));
    expect(args.onFilterChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        selectedPartsOfSpeech: ['noun'],
        genders: ['masc', 'plural'],
      }),
    );

    await userEvent.click(checkbox(t('partOfSpeech.long.verb')));
    expect(args.onFilterChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        selectedPartsOfSpeech: ['noun', 'verb'],
        genders: [],
      }),
    );
    expect(isOff()).toBe(true);

    await userEvent.click(checkbox(t('wordBank.allTypes')));
    expect(args.onFilterChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ selectedPartsOfSpeech: [], genders: [] }),
    );
    await userEvent.keyboard('{Escape}');
  },
};

export const SwitchingMenus: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(document.body);
    const sort = await canvas.findByRole('button', {
      name: t('wordBank.sort'),
    });
    const filter = canvas.getByRole('button', { name: t('wordBank.filter') });
    const openMenus = () =>
      page
        .queryAllByRole('dialog')
        .map((dialog) => dialog.getAttribute('aria-label'));
    const expectOnly = (label: string) =>
      waitFor(() => expect(openMenus()).toEqual([label]));

    await userEvent.click(filter);
    await expectOnly(t('wordBank.filter'));
    await userEvent.click(sort);
    await expectOnly(t('wordBank.sort'));
    await userEvent.click(filter);
    await expectOnly(t('wordBank.filter'));
    await userEvent.click(filter);
    await waitFor(() => expect(openMenus()).toEqual([]));
  },
};
