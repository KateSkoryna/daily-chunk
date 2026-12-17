import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import {
  SentenceBuilder,
  type SentenceTile,
} from '../../components/SentenceBuilder/SentenceBuilder';
import { Text } from '../../components/ui/text';

type BossBuildTaskProps = {
  translation: string;
  placed: SentenceTile[];
  pool: SentenceTile[];
  isLocked: boolean;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
};

function BossBuildTask({
  translation,
  placed,
  pool,
  isLocked,
  onAdd,
  onRemove,
}: BossBuildTaskProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-4">
      <SectionLabel>{t('boss.buildPrompt')}</SectionLabel>
      <Text variant="reading">{translation}</Text>
      <SentenceBuilder
        answer={placed}
        pool={pool}
        onAdd={isLocked ? () => undefined : onAdd}
        onRemove={isLocked ? undefined : onRemove}
        answerLabel={t('sentenceBuilder.answer')}
      />
      <Text variant="caption">{t('boss.buildHint')}</Text>
    </View>
  );
}

export { BossBuildTask };
export type { BossBuildTaskProps };
