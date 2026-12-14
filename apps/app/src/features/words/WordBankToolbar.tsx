import {
  canFilterByGender,
  partsOfSpeech,
  selectGender,
  selectPartOfSpeech,
  wordBankSorts,
  type WordBankFilter,
  type WordBankSort,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { genderRoles } from '@daily-chunk/languages';
import { Fragment, useRef } from 'react';
import { View } from 'react-native';

import { CheckList } from '../../components/CheckList/CheckList';
import { OptionList } from '../../components/OptionList/OptionList';
import { Button } from '../../components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverTriggerRef,
} from '../../components/ui/popover';
import { Text } from '../../components/ui/text';

const sortLabelKeys = {
  newest: 'wordBank.sortNewest',
  oldest: 'wordBank.sortOldest',
  alphabetical: 'wordBank.sortAlphabetical',
  stage: 'wordBank.sortStage',
} as const satisfies Record<WordBankSort, string>;

type WordBankToolbarProps = {
  filter: WordBankFilter;
  onFilterChange: (filter: WordBankFilter) => void;
  sort: WordBankSort;
  onSortChange: (sort: WordBankSort) => void;
};

function WordBankToolbar({
  filter,
  onFilterChange,
  sort,
  onSortChange,
}: WordBankToolbarProps) {
  const { t } = useTranslation();
  const sortTrigger = useRef<PopoverTriggerRef>(null);
  const { selectedPartsOfSpeech, genders } = filter;
  const activeFilters = selectedPartsOfSpeech.length + genders.length;
  const isGenderOff = !canFilterByGender(selectedPartsOfSpeech);

  return (
    <View className="flex-row justify-end gap-2">
      <Popover>
        <PopoverTrigger ref={sortTrigger} asChild>
          <Button variant="secondary" size="compact">
            <Text>{t('wordBank.sort')}</Text>
          </Button>
        </PopoverTrigger>
        <PopoverContent accessibilityLabel={t('wordBank.sort')}>
          <OptionList
            accessibilityLabel={t('wordBank.sort')}
            options={wordBankSorts.map((order) => ({
              value: order,
              label: t(sortLabelKeys[order]),
            }))}
            value={sort}
            onSelect={(order) => {
              onSortChange(order);
              sortTrigger.current?.close();
            }}
          />
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="secondary" size="compact">
            <Text>
              {activeFilters > 0
                ? t('wordBank.filterActive', { active: activeFilters })
                : t('wordBank.filter')}
            </Text>
          </Button>
        </PopoverTrigger>
        <PopoverContent accessibilityLabel={t('wordBank.filter')}>
          <CheckList accessibilityLabel={t('wordBank.typeLabel')}>
            <CheckList.Row
              label={t('wordBank.allTypes')}
              isChecked={selectedPartsOfSpeech.length === 0}
              onCheckedChange={() =>
                onFilterChange({
                  ...filter,
                  selectedPartsOfSpeech: [],
                  genders: [],
                })
              }
            />
            {partsOfSpeech.map((partOfSpeech) => (
              <Fragment key={partOfSpeech}>
                <CheckList.Row
                  label={t(`partOfSpeech.long.${partOfSpeech}`)}
                  isChecked={selectedPartsOfSpeech.includes(partOfSpeech)}
                  onCheckedChange={(isChecked) =>
                    onFilterChange(
                      selectPartOfSpeech(filter, partOfSpeech, isChecked),
                    )
                  }
                />
                {partOfSpeech === 'noun' ? (
                  <CheckList.Sub accessibilityLabel={t('wordBank.filterLabel')}>
                    <CheckList.Row
                      label={t('wordBank.allGenders')}
                      isChecked={!isGenderOff && genders.length === 0}
                      onCheckedChange={() =>
                        onFilterChange({ ...filter, genders: [] })
                      }
                      isDisabled={isGenderOff}
                    />
                    {genderRoles.map((gender) => (
                      <CheckList.Row
                        key={gender}
                        label={t(`wordBank.gender.${gender}`)}
                        isChecked={genders.includes(gender)}
                        onCheckedChange={(isChecked) =>
                          onFilterChange(
                            selectGender(filter, gender, isChecked),
                          )
                        }
                        isDisabled={isGenderOff}
                      />
                    ))}
                  </CheckList.Sub>
                ) : null}
              </Fragment>
            ))}
          </CheckList>
        </PopoverContent>
      </Popover>
    </View>
  );
}

export { WordBankToolbar };
export type { WordBankToolbarProps };
