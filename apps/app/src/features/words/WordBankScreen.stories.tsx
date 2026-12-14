import type { WordBankFilter } from '@daily-chunk/core';
import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor } from '../../lib/story-text';
import { fahrkarte, gleis, wordBankWords } from '../../mocks/words';
import { WordBankScreen, type WordBankScreenProps } from './WordBankScreen';
import { wordBankScreenMeta } from './WordBankScreen.meta';

const everything: WordBankFilter = {
  status: 'all',
  selectedPartsOfSpeech: [],
  genders: [],
  search: '',
};

function FilterableWordBank({
  filter,
  onFilterChange,
  sort,
  onSortChange,
  ...props
}: WordBankScreenProps) {
  const [current, setCurrent] = useState(filter);
  const [currentSort, setCurrentSort] = useState(sort);

  return (
    <WordBankScreen
      {...props}
      filter={current}
      onFilterChange={(next) => {
        setCurrent(next);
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
  title: 'Screens/WordBank',
  component: WordBankScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(wordBankScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    words: wordBankWords,
    targetLanguage: 'de',
    nativeLanguage: 'en',
    filter: everything,
    onFilterChange: fn(),
    sort: 'newest',
    onSortChange: fn(),
  },
  render: (args, { globals }) => (
    <View className="min-h-screen">
      <FilterableWordBank {...args} nativeLanguage={appLanguageOf(globals)} />
    </View>
  ),
} satisfies Meta<typeof WordBankScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

const rowsOf = (canvasElement: HTMLElement) =>
  within(canvasElement).queryAllByRole('listitem');

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const language = appLanguageOf(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: t('wordBank.title') }),
    ).toBeTruthy();
    expect(
      canvas
        .getByRole('tab', { name: t('wordBank.statusAll') })
        .getAttribute('aria-selected'),
    ).toBe('true');
    expect(rowsOf(canvasElement)).toHaveLength(5);
    expect(canvas.getByText(fahrkarte.translations[language])).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('wordBank.stage', { stage: 3 }) }),
    ).toBeTruthy();
    expect(
      canvas.getByRole('textbox', { name: t('wordBank.searchLabel') }),
    ).toBeTruthy();
    expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth,
    );
  },
};

export const LearnedTab: Story = {
  args: {
    words: [
      ...wordBankWords.slice(0, 3),
      { ...gleis, reviewStage: 5, learnedAt: '2026-12-01T08:00:00Z' },
    ],
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole('tab', { name: t('wordBank.statusLearned') }),
    );

    expect(rowsOf(canvasElement)).toHaveLength(1);
    expect(rowsOf(canvasElement)[0]!.textContent).toContain('Gleis');
  },
};

export const FilteredByArticle: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole('button', { name: t('wordBank.filter') }),
    );
    const menu = within(document.body);
    await userEvent.click(
      await menu.findByRole('checkbox', { name: t('partOfSpeech.long.noun') }),
    );
    await userEvent.click(
      menu.getByRole('checkbox', { name: t('wordBank.gender.masc') }),
    );
    await userEvent.keyboard('{Escape}');

    expect(rowsOf(canvasElement)).toHaveLength(2);

    await userEvent.type(
      canvas.getByRole('textbox', { name: t('wordBank.searchLabel') }),
      'bahn',
    );

    expect(rowsOf(canvasElement)).toHaveLength(1);
    expect(rowsOf(canvasElement)[0]!.textContent).toContain('Bahnhof');
    expect(
      canvas.getByRole('button', {
        name: t('wordBank.filterActive', { active: 2 }),
      }),
    ).toBeTruthy();
  },
};

export const SortedByWord: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole('button', { name: t('wordBank.sort') }),
    );
    const menu = within(document.body);
    await userEvent.click(
      await menu.findByRole('radio', {
        name: t('wordBank.sortAlphabetical'),
      }),
    );

    expect(rowsOf(canvasElement)[0]!.textContent).toContain('Bahnhof');
    expect(rowsOf(canvasElement)[4]!.textContent).toContain('verspätet');
    await waitFor(() => expect(menu.queryByRole('radio')).toBeNull());
  },
};

export const Searching: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.type(
      await canvas.findByRole('textbox', { name: t('wordBank.searchLabel') }),
      'kuhl',
    );

    expect(rowsOf(canvasElement)).toHaveLength(1);
    expect(rowsOf(canvasElement)[0]!.textContent).toContain('Kühlschrank');
  },
};

export const NoMatch: Story = {
  args: { filter: { ...everything, search: 'zebra' } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('wordBank.noMatch'))).toBeTruthy();
    expect(rowsOf(canvasElement)).toHaveLength(0);
  },
};

export const Empty: Story = {
  args: { words: [] },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('wordBank.noMatch'))).toBeTruthy();
    expect(canvas.getAllByText('0')).toHaveLength(4);
  },
};

export const NarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    for (const key of [
      'wordBank.total',
      'wordBank.statusLearned',
      'wordBank.statusLearning',
      'wordBank.statusNew',
    ] as const) {
      const label = (await canvas.findAllByText(t(key)))[0]!;
      const tile = label.parentElement!;
      expect(label.getBoundingClientRect().width).toBeLessThanOrEqual(
        tile.getBoundingClientRect().width,
      );
    }
    expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth,
    );
  },
};
