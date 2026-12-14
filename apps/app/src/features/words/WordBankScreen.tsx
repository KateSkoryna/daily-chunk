import {
  filterWordBank,
  sortWordBank,
  wordBankCounts,
  wordBankTabs,
  type Word,
  type WordBankFilter,
  type WordBankSort,
  type WordBankTab,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import type { NativeLanguage, TargetLanguage } from '@daily-chunk/languages';
import { View } from 'react-native';

import { AnswerField } from '../../components/AnswerField/AnswerField';
import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { ListGroup } from '../../components/ListGroup/ListGroup';
import { Noun } from '../../components/Noun/Noun';
import { ProgressPips } from '../../components/ProgressPips/ProgressPips';
import { Screen } from '../../components/Screen/Screen';
import { SegmentedTabs } from '../../components/SegmentedTabs/SegmentedTabs';
import {
  StatTile,
  type StatTileTone,
} from '../../components/StatTile/StatTile';
import { Text } from '../../components/ui/text';
import { WordBankToolbar } from './WordBankToolbar';

const counters = [
  { key: 'total', tone: 'primary', labelKey: 'wordBank.total' },
  { key: 'learned', tone: 'success', labelKey: 'wordBank.statusLearned' },
  { key: 'learning', tone: 'neutral', labelKey: 'wordBank.statusLearning' },
  { key: 'new', tone: 'highlight', labelKey: 'wordBank.statusNew' },
] as const satisfies readonly { tone: StatTileTone; [key: string]: string }[];

const statusLabelKeys = {
  all: 'wordBank.statusAll',
  new: 'wordBank.statusNew',
  learning: 'wordBank.statusLearning',
  learned: 'wordBank.statusLearned',
} as const satisfies Record<WordBankTab, string>;

type WordBankScreenProps = {
  words: Word[];
  targetLanguage: TargetLanguage;
  nativeLanguage: NativeLanguage;
  filter: WordBankFilter;
  onFilterChange: (filter: WordBankFilter) => void;
  sort: WordBankSort;
  onSortChange: (sort: WordBankSort) => void;
};

function WordBankScreen({
  words,
  targetLanguage,
  nativeLanguage,
  filter,
  onFilterChange,
  sort,
  onSortChange,
}: WordBankScreenProps) {
  const { t } = useTranslation();
  const counts = wordBankCounts(words);
  const shown = sortWordBank(
    filterWordBank(words, filter, nativeLanguage),
    sort,
  );

  return (
    <Screen className="gap-4">
      <GlitchTitle variant="display-l">{t('wordBank.title')}</GlitchTitle>
      <View className="flex-row gap-2">
        {counters.map((counter) => (
          <StatTile
            key={counter.key}
            variant="plain"
            tone={counter.tone}
            value={String(counts[counter.key])}
            label={t(counter.labelKey)}
          />
        ))}
      </View>
      <AnswerField
        value={filter.search}
        onChangeText={(search) => onFilterChange({ ...filter, search })}
        accessibilityLabel={t('wordBank.searchLabel')}
        placeholder={t('wordBank.searchPlaceholder', {
          target: t(`wordBank.searchIn.${targetLanguage}`),
          native: t(`wordBank.searchIn.${nativeLanguage}`),
        })}
      />
      <SegmentedTabs
        label={t('wordBank.statusLabel')}
        value={filter.status}
        onValueChange={(status) =>
          onFilterChange({ ...filter, status: status as WordBankTab })
        }
      >
        {wordBankTabs.map((status) => (
          <SegmentedTabs.Tab key={status} value={status}>
            {t(statusLabelKeys[status])}
          </SegmentedTabs.Tab>
        ))}
      </SegmentedTabs>
      <WordBankToolbar
        filter={filter}
        onFilterChange={onFilterChange}
        sort={sort}
        onSortChange={onSortChange}
      />
      {shown.length === 0 ? (
        <Text variant="body-sm">{t('wordBank.noMatch')}</Text>
      ) : (
        <ListGroup>
          {shown.map((word) => (
            <ListGroup.Row
              key={word.id}
              right={
                <ProgressPips
                  value={word.reviewStage}
                  label={t('wordBank.stage', { stage: word.reviewStage })}
                />
              }
            >
              {word.gender ? (
                <Noun
                  gender={word.gender}
                  targetLanguage={word.targetLanguage}
                  variant="option"
                >
                  {word.lemma}
                </Noun>
              ) : (
                <Text variant="option">{word.lemma}</Text>
              )}
              <Text variant="body-sm">{word.translations[nativeLanguage]}</Text>
            </ListGroup.Row>
          ))}
        </ListGroup>
      )}
    </Screen>
  );
}

export { WordBankScreen };
export type { WordBankScreenProps };
