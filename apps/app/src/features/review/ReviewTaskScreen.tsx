import { useTranslation } from '@daily-chunk/i18n';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { ResultLine } from '../../components/ResultLine/ResultLine';
import { Screen } from '../../components/Screen/Screen';
import { TopBar } from '../../components/TopBar/TopBar';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';

type ReviewResult = 'correct' | 'wrong';

type ReviewTaskScreenProps = {
  cardNumber: number;
  cardTotal: number;
  intervalDays?: number;
  lessonNumber?: number;
  prompt: string;
  result?: ReviewResult;
  nextReviewDays?: number;
  isLastCard: boolean;
  onNext: () => void;
  onQuit: () => void;
  children: ReactNode;
};

function ReviewFeedback({
  prompt,
  result,
  nextReviewDays,
}: Pick<ReviewTaskScreenProps, 'prompt' | 'result' | 'nextReviewDays'>) {
  const { t } = useTranslation();

  if (result === undefined) {
    return (
      <Text variant="label" className="uppercase text-muted-foreground">
        {prompt}
      </Text>
    );
  }

  const isCorrect = result === 'correct';
  const text = !isCorrect
    ? t('review.wrong')
    : nextReviewDays === undefined
      ? t('review.correctLearned')
      : t('review.correctNext', { count: nextReviewDays });

  return (
    <ResultLine
      status={result}
      iconLabel={t(isCorrect ? 'answer.correct' : 'answer.wrong')}
    >
      {text}
    </ResultLine>
  );
}

function ReviewTaskScreen({
  cardNumber,
  cardTotal,
  intervalDays,
  lessonNumber,
  prompt,
  result,
  nextReviewDays,
  isLastCard,
  onNext,
  onQuit,
  children,
}: ReviewTaskScreenProps) {
  const { t } = useTranslation();

  return (
    <Screen className="gap-4">
      <GlitchTitle variant="display-l">{t('review.title')}</GlitchTitle>
      <View className="flex-row items-center justify-between">
        <Text variant="label" className="text-muted-foreground">
          {t('review.cardCount', { current: cardNumber, total: cardTotal })}
        </Text>
        <TopBar.Action
          icon="cross"
          iconPosition="end"
          label={t('lesson.quit')}
          onPress={onQuit}
        />
      </View>
      <View className="flex-row justify-between gap-4">
        {intervalDays === undefined ? null : (
          <Text variant="caption" className="uppercase">
            {t('review.stage', { count: intervalDays })}
          </Text>
        )}
        {lessonNumber === undefined ? null : (
          <Text variant="caption" className="uppercase">
            {t('review.fromLesson', { number: lessonNumber })}
          </Text>
        )}
      </View>
      {children}
      <ReviewFeedback
        prompt={prompt}
        result={result}
        nextReviewDays={nextReviewDays}
      />
      <View className="mt-auto">
        <Button disabled={result === undefined} onPress={onNext}>
          <Text>{t(isLastCard ? 'review.finish' : 'review.nextCard')}</Text>
        </Button>
      </View>
    </Screen>
  );
}

export { ReviewTaskScreen };
export type { ReviewResult, ReviewTaskScreenProps };
