import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { Notice } from '../../components/Notice/Notice';
import {
  SentenceBuilder,
  type SentenceTile,
} from '../../components/SentenceBuilder/SentenceBuilder';
import { Text } from '../../components/ui/text';

type ReviewWordOrderTaskProps = {
  translation: string;
  placed: SentenceTile[];
  pool: SentenceTile[];
  wrongTileId?: string;
  onTilePress: (id: string) => void;
};

function ReviewWordOrderTask({
  translation,
  placed,
  pool,
  wrongTileId,
  onTilePress,
}: ReviewWordOrderTaskProps) {
  const { t } = useTranslation();
  const markedPool = pool.map((tile) =>
    tile.id === wrongTileId
      ? {
          ...tile,
          status: 'wrong' as const,
          label: t('answer.wrongTile', { word: tile.text }),
        }
      : tile,
  );

  return (
    <View className="gap-4">
      <View className="border-2 border-border bg-card p-3.5">
        <Text variant="reading">{translation}</Text>
      </View>
      <SentenceBuilder
        answer={placed}
        pool={markedPool}
        onAdd={onTilePress}
        answerLabel={t('sentenceBuilder.answer')}
      />
      {wrongTileId ? <Notice>{t('answer.notThis')}</Notice> : null}
    </View>
  );
}

export { ReviewWordOrderTask };
export type { ReviewWordOrderTaskProps };
