import {
  badgeIds,
  lessonsPerRank,
  rankCount,
  rankFor,
  rankStart,
  type BadgeId,
  type BadgeStatus,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import {
  BadgeTile,
  type BadgeTone,
} from '../../components/BadgeTile/BadgeTile';
import type { IconName } from '../../components/Icon/icon-shapes';
import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { LessonStepper } from '../../components/LessonStepper/LessonStepper';
import { RankLadder } from '../../components/RankLadder/RankLadder';
import { RankStar } from '../../components/RankStar/RankStar';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { Text } from '../../components/ui/text';
import { romanNumeral } from '../../lib/roman-numeral';
import { HardShadow } from '../../theme/HardShadow/HardShadow';
import { badgeKeys, rankNameKeys } from './score-keys';

const badgeIcons = {
  streak: 'flame',
  articleAce: 'book',
  bossDown: 'boss',
} satisfies Record<BadgeId, IconName>;

const badgeTones = {
  streak: 'chart-2',
  articleAce: 'chart-4',
  bossDown: 'chart-3',
} satisfies Record<BadgeId, BadgeTone>;

type ScoreScreenProps = {
  lessonCount: number;
  badges: Record<BadgeId, BadgeStatus>;
};

function ScoreScreen({ lessonCount, badges }: ScoreScreenProps) {
  const { t } = useTranslation();
  const { rank, lessonsIntoRank, lessonsToNext } = rankFor(lessonCount);
  const rankName = (number: number) => t(rankNameKeys[number - 1]!);
  const ladder = Array.from({ length: rankCount }, (_, index) => ({
    startsAt: rankStart(index + 1),
    name: rankName(index + 1),
  }));

  return (
    <Screen className="gap-3">
      <GlitchTitle variant="display-l">{t('score.title')}</GlitchTitle>
      <HardShadow>
        <View className="gap-2 border-2 border-highlight bg-card p-3">
          <View className="flex-row items-center gap-3.5">
            <RankStar
              numeral={romanNumeral(rank)}
              accessibilityLabel={t('score.rankStarLabel', { rank })}
            />
            <View className="flex-1 gap-1">
              <Text variant="caption">
                {t('score.rankOf', { rank, total: rankCount })}
              </Text>
              <Text variant="display-btn">{rankName(rank)}</Text>
            </View>
          </View>
          <LessonStepper
            variant="progress"
            total={lessonsPerRank}
            current={lessonsIntoRank}
            label={
              lessonsToNext === undefined
                ? t('score.progressTop', { count: lessonCount })
                : t('score.progress', {
                    count: lessonCount,
                    left: lessonsToNext,
                  })
            }
            xpLabel={
              lessonsToNext === undefined
                ? t('score.topRank')
                : t('score.nextRank', { name: rankName(rank + 1) })
            }
          />
        </View>
      </HardShadow>
      <View className="gap-2">
        <SectionLabel>{t('score.ladderTitle')}</SectionLabel>
        <RankLadder ranks={ladder} lessonCount={lessonCount} />
      </View>
      <View className="gap-2">
        <SectionLabel>{t('score.badgesTitle')}</SectionLabel>
        <View className="flex-row gap-2">
          {badgeIds.map((id) => {
            const { isEarned, current, total } = badges[id];
            const progressLabel = isEarned
              ? t('score.badgeEarned')
              : t(badgeKeys[id].progress, { current, total });
            return (
              <BadgeTile
                key={id}
                label={t(badgeKeys[id].name)}
                iconName={badgeIcons[id]}
                tone={badgeTones[id]}
                isEarned={isEarned}
                progressLabel={progressLabel}
                progressPercent={Math.round((current / total) * 100)}
                accessibilityLabel={
                  isEarned
                    ? `${t(badgeKeys[id].name)}. ${t('score.badgeEarned')}. ${t(badgeKeys[id].rule)}`
                    : `${t(badgeKeys[id].name)}. ${t('score.badgeNotEarned')}. ${progressLabel}. ${t(badgeKeys[id].rule)}`
                }
              />
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

export { ScoreScreen };
export type { ScoreScreenProps };
