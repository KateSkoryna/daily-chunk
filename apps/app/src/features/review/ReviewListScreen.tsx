import { reviewMinutes, type ReviewDay } from '@daily-chunk/core';
import { useAppLanguage, useTranslation } from '@daily-chunk/i18n';
import { useState } from 'react';
import { View } from 'react-native';

import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { Icon } from '../../components/Icon/Icon';
import { LessonCard } from '../../components/LessonCard/LessonCard';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import { cn } from '../../lib/utils';

type ReviewListScreenProps = {
  dueCount: number;
  days: ReviewDay[];
  onStart: () => void;
};

function ReviewListScreen({ dueCount, days, onStart }: ReviewListScreenProps) {
  const { t } = useTranslation();
  const { appLanguage } = useAppLanguage();
  const [openDay, setOpenDay] = useState<string>();
  const formatDay = new Intl.DateTimeFormat(appLanguage, {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

  return (
    <Screen className="gap-3">
      <GlitchTitle variant="display-l">{t('review.title')}</GlitchTitle>
      <View className="gap-2">
        <SectionLabel>{t('review.today')}</SectionLabel>
        <View className="gap-2.5 border-2 border-border bg-card p-3">
          {dueCount > 0 ? (
            <>
              <View className="flex-row items-center justify-between gap-3">
                <Text variant="label-sm">
                  {t('review.dueCount', { count: dueCount })}
                </Text>
                <Text variant="label-sm" className="text-muted-foreground">
                  {t('review.minutes', { count: reviewMinutes(dueCount) })}
                </Text>
              </View>
              <Button size="compact" onPress={onStart}>
                <Text>{t('review.start')}</Text>
              </Button>
            </>
          ) : (
            <Text variant="body" className="text-muted-foreground">
              {t('review.nothingDue')}
            </Text>
          )}
        </View>
      </View>
      <View className={cn('gap-2', openDay !== undefined && 'z-10')}>
        <SectionLabel>{t('review.pastTitle')}</SectionLabel>
        {days.length === 0 && (
          <Text variant="body" className="text-muted-foreground">
            {t('review.noPast')}
          </Text>
        )}
        {days.map(({ day, correct, total }) => (
          <LessonCard
            key={day}
            marker={
              <View className="min-w-8 items-center">
                <Icon name="check" decorative className="text-success" />
              </View>
            }
            isOpen={openDay === day}
            onToggle={() =>
              setOpenDay((current) => (current === day ? undefined : day))
            }
            head={
              <View className="gap-1">
                <Text variant="label-sm">
                  {formatDay.format(new Date(day))}
                </Text>
                <Text variant="caption" className="text-muted-foreground">
                  {t('review.finishedLine', { correct, total })}
                </Text>
              </View>
            }
          >
            <LessonCard.Stats>
              <LessonCard.Stat
                label={t('review.answers')}
                value={String(total)}
              />
              <LessonCard.Stat
                label={t('review.right')}
                value={String(correct)}
                tone="accuracy"
              />
              <LessonCard.Stat
                label={t('review.missed')}
                value={String(total - correct)}
              />
            </LessonCard.Stats>
          </LessonCard>
        ))}
      </View>
    </Screen>
  );
}

export { ReviewListScreen };
export type { ReviewListScreenProps };
