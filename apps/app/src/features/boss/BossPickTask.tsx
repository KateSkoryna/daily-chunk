import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { OptionGrid } from '../../components/OptionGrid/OptionGrid';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { Text } from '../../components/ui/text';

type BossPickTaskProps = {
  word: string;
  options: string[];
  value: string | null;
  correctAnswer?: string;
  onSelect: (option: string) => void;
};

function BossPickTask({
  word,
  options,
  value,
  correctAnswer,
  onSelect,
}: BossPickTaskProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-4">
      <SectionLabel>{t('boss.pickPrompt')}</SectionLabel>
      <Text variant="word-l">{word}</Text>
      <OptionGrid
        options={options}
        value={value}
        correctAnswer={correctAnswer}
        columns={1}
        onSelect={onSelect}
        accessibilityLabel={t('boss.pickGroup')}
      />
    </View>
  );
}

export { BossPickTask };
export type { BossPickTaskProps };
