import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { AnswerField } from '../../components/AnswerField/AnswerField';
import { GapFill } from '../../components/GapFill/GapFill';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import type { ReviewResult } from './ReviewTaskScreen';

type ReviewGapFillTaskProps = {
  before: string;
  after: string;
  answer: string;
  translation: string;
  typed: string;
  result?: ReviewResult;
  onTypedChange: (text: string) => void;
  onCheck: () => void;
};

function ReviewGapFillTask({
  before,
  after,
  answer,
  translation,
  typed,
  result,
  onTypedChange,
  onCheck,
}: ReviewGapFillTaskProps) {
  const { t } = useTranslation();
  const isChecked = result !== undefined;

  return (
    <GapFill
      before={before}
      after={after}
      answer={typed.trim() === '' ? null : typed}
      status={result ?? 'open'}
      blankLabel={t('gapFill.blank')}
    >
      <View className="gap-3">
        <Text variant="body-sm">{translation}</Text>
        <AnswerField
          value={typed}
          onChangeText={onTypedChange}
          onSubmit={onCheck}
          status={result ?? 'open'}
          accessibilityLabel={t('review.fieldLabel')}
        />
        {result === 'wrong' ? (
          <Text variant="body-sm" className="text-foreground">
            {t('review.rightAnswer', { word: answer })}
          </Text>
        ) : null}
        {isChecked ? null : (
          <Button
            variant="secondary"
            disabled={typed.trim() === ''}
            onPress={onCheck}
          >
            <Text>{t('review.check')}</Text>
          </Button>
        )}
      </View>
    </GapFill>
  );
}

export { ReviewGapFillTask };
export type { ReviewGapFillTaskProps };
