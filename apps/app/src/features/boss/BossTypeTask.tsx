import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { AnswerField } from '../../components/AnswerField/AnswerField';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { Text } from '../../components/ui/text';

type BossTypeTaskProps = {
  translation: string;
  typed: string;
  status?: 'correct' | 'wrong';
  onTypedChange: (text: string) => void;
  onSubmit: () => void;
};

function BossTypeTask({
  translation,
  typed,
  status,
  onTypedChange,
  onSubmit,
}: BossTypeTaskProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-4">
      <SectionLabel>{t('boss.typePrompt')}</SectionLabel>
      <View className="border-2 border-border bg-card p-3.5">
        <Text variant="reading">{translation}</Text>
      </View>
      <AnswerField
        value={typed}
        onChangeText={onTypedChange}
        onSubmit={onSubmit}
        status={status ?? 'open'}
        accessibilityLabel={t('boss.typeField')}
      />
    </View>
  );
}

export { BossTypeTask };
export type { BossTypeTaskProps };
