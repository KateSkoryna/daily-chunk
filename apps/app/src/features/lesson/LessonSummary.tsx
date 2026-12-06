import type { Word } from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { ListGroup } from '../../components/ListGroup/ListGroup';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { StatTile } from '../../components/StatTile/StatTile';
import { TutorQuote } from '../../components/TutorQuote/TutorQuote';
import { WordTag } from '../../components/WordTag/WordTag';
import { Text } from '../../components/ui/text';

type LessonSummaryProps = {
  streakDays: number;
  accuracyPercent?: number;
  reviewWords: Word[];
};

function LessonSummary({
  streakDays,
  accuracyPercent,
  reviewWords,
}: LessonSummaryProps) {
  const { t } = useTranslation();

  return (
    <View className="w-full max-w-content gap-4 self-center">
      <View className="flex-row gap-2">
        <StatTile
          variant="success"
          value={String(streakDays)}
          label={t('stats.dayStreak')}
        />
        {accuracyPercent === undefined ? null : (
          <StatTile
            variant="highlight"
            value={`${accuracyPercent}%`}
            label={t('stats.accuracy')}
          />
        )}
      </View>
      {reviewWords.length === 0 ? null : (
        <>
          <TutorQuote tabLabel={t('tutor.says')}>
            {t('done.chunkLine', { count: reviewWords.length })}
          </TutorQuote>
          <View className="gap-2">
            <SectionLabel>{t('done.addedToReview')}</SectionLabel>
            <ListGroup>
              {reviewWords.map((word) => (
                <ListGroup.Row
                  key={word.id}
                  left={<WordTag word={word} className="min-w-14" />}
                  right={
                    <Text variant="caption" className="uppercase">
                      {t('done.tomorrow')}
                    </Text>
                  }
                >
                  <Text variant="option">{word.lemma}</Text>
                </ListGroup.Row>
              ))}
            </ListGroup>
          </View>
        </>
      )}
    </View>
  );
}

export { LessonSummary };
export type { LessonSummaryProps };
