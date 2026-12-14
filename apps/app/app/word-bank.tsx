import type { WordBankFilter, WordBankSort } from '@daily-chunk/core';
import { useState } from 'react';

import { WordBankScreen } from '../src/features/words/WordBankScreen';
import { useAppStore, useStartAppStore } from '../src/state/use-app-store';

export default function WordBankRoute() {
  useStartAppStore();
  const profile = useAppStore((state) => state.profile);
  const words = useAppStore((state) => state.words);
  const [filter, setFilter] = useState<WordBankFilter>({
    status: 'all',
    selectedPartsOfSpeech: [],
    genders: [],
    search: '',
  });

  const [sort, setSort] = useState<WordBankSort>('newest');

  if (!profile) return null;

  const { targetLanguage, nativeLanguage } = profile.languages;

  return (
    <WordBankScreen
      words={words}
      targetLanguage={targetLanguage}
      nativeLanguage={nativeLanguage}
      filter={filter}
      onFilterChange={setFilter}
      sort={sort}
      onSortChange={setSort}
    />
  );
}
