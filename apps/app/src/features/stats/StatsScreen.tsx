import {
  learnedPerDay,
  learnedPerMonth,
  learnedPerWeek,
  weekStart,
  wordBankCounts,
  wordsAnsweredIn,
  wordsByPartOfSpeech,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { useState } from 'react';
import { View } from 'react-native';

import { BarChart } from '../../components/BarChart/BarChart';
import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { InfoPopover } from '../../components/InfoPopover/InfoPopover';
import { Panel } from '../../components/Panel/Panel';
import { RankedBars } from '../../components/RankedBars/RankedBars';
import { Screen } from '../../components/Screen/Screen';
import { SegmentedTabs } from '../../components/SegmentedTabs/SegmentedTabs';
import { StatTile } from '../../components/StatTile/StatTile';
import { Text } from '../../components/ui/text';
import { formatShortDateRange } from '../../lib/format-short-date';
import {
  hardSpotViews,
  useHardSpots,
  type HardSpotData,
  type HardSpotView,
} from './use-hard-spots';

const periods = ['week', 'month', 'year'] as const;
type Period = (typeof periods)[number];

const dayKeys = [
  'stats.days.mon',
  'stats.days.tue',
  'stats.days.wed',
  'stats.days.thu',
  'stats.days.fri',
  'stats.days.sat',
  'stats.days.sun',
] as const;

const monthKeys = [
  'stats.months.jan',
  'stats.months.feb',
  'stats.months.mar',
  'stats.months.apr',
  'stats.months.may',
  'stats.months.jun',
  'stats.months.jul',
  'stats.months.aug',
  'stats.months.sep',
  'stats.months.oct',
  'stats.months.nov',
  'stats.months.dec',
] as const;

const monthShortKeys = [
  'stats.monthsShort.jan',
  'stats.monthsShort.feb',
  'stats.monthsShort.mar',
  'stats.monthsShort.apr',
  'stats.monthsShort.may',
  'stats.monthsShort.jun',
  'stats.monthsShort.jul',
  'stats.monthsShort.aug',
  'stats.monthsShort.sep',
  'stats.monthsShort.oct',
  'stats.monthsShort.nov',
  'stats.monthsShort.dec',
] as const;

const totalKeys = {
  week: 'stats.totalWeek',
  month: 'stats.totalMonth',
  year: 'stats.totalYear',
} as const satisfies Record<Period, string>;

const chartKeys = {
  week: 'stats.chartWeek',
  month: 'stats.chartMonth',
  year: 'stats.chartYear',
} as const satisfies Record<Period, string>;

type PracticeTime = {
  totalMinutes: number;
};

type StatsScreenProps = HardSpotData & {
  now: Date;
  practiceTime?: PracticeTime;
};

type AccuracyColumnProps = {
  view: HardSpotView;
  data: HardSpotData;
  pick: 'hardest' | 'best';
  percentClassName: string;
};

function AccuracyColumn({
  view,
  data,
  pick,
  percentClassName,
}: AccuracyColumnProps) {
  const { t } = useTranslation();
  const spot = useHardSpots(view, data)[pick];
  const hasAnswers = spot?.percent !== undefined;

  return (
    <View className="min-w-0 flex-1 items-center gap-1">
      <Text variant="caption" numberOfLines={1}>
        {t(`stats.groupsShort.${view}`)}
      </Text>
      <Text
        variant="ui"
        className="text-center text-foreground"
        numberOfLines={2}
      >
        {hasAnswers ? spot.name : t('stats.noAnswers')}
      </Text>
      {hasAnswers ? (
        <Text variant="display-btn" className={percentClassName}>
          {`${spot.percent}%`}
        </Text>
      ) : null}
    </View>
  );
}

type AccuracyPanelProps = Omit<AccuracyColumnProps, 'view'> & {
  title: string;
  info: string;
};

function AccuracyPanel({ title, info, ...columnProps }: AccuracyPanelProps) {
  const { t } = useTranslation();

  return (
    <Panel
      title={title}
      trailing={
        <InfoPopover label={t('stats.infoLabel', { title })}>
          {info}
        </InfoPopover>
      }
      className="flex-1 p-2"
    >
      <View className="flex-row gap-1">
        {hardSpotViews.map((view) => (
          <AccuracyColumn key={view} view={view} {...columnProps} />
        ))}
      </View>
    </Panel>
  );
}

function StatsScreen({ now, practiceTime, ...data }: StatsScreenProps) {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<Period>('week');
  const { words, reviewLogs } = data;

  const learned =
    period === 'week'
      ? learnedPerDay(reviewLogs, now)
      : period === 'month'
        ? learnedPerWeek(reviewLogs, now)
        : learnedPerMonth(reviewLogs, now);
  const total = wordsAnsweredIn(reviewLogs, period, now);
  const bars = learned.map((bar, index) => ({
    label:
      period === 'week'
        ? t(dayKeys[index]!)
        : period === 'month'
          ? t('stats.weekNumber', { number: index + 1 })
          : t(monthKeys[index]!),
    value: bar.count,
    isCurrent: bar.isCurrent,
  }));
  const firstDay = weekStart(now);
  const range =
    period === 'week'
      ? formatShortDateRange(
          firstDay,
          new Date(
            firstDay.getFullYear(),
            firstDay.getMonth(),
            firstDay.getDate() + 6,
          ),
        )
      : period === 'month'
        ? `${t(monthShortKeys[now.getMonth()]!)} ${now.getFullYear()}`
        : String(now.getFullYear());
  const partsTotal = wordsByPartOfSpeech(words).reduce(
    (sum, part) => sum + part.count,
    0,
  );
  const partRows = wordsByPartOfSpeech(words)
    .map((part, index) => ({ ...part, index }))
    .sort(
      (first, second) =>
        second.count - first.count || first.index - second.index,
    )
    .map((part) => ({
      label: t(`stats.partsOfSpeech.${part.key}`),
      value: part.count,
    }));
  const dash = t('stats.noAnswers');

  return (
    <Screen className="gap-3">
      <GlitchTitle variant="display-l">{t('stats.title')}</GlitchTitle>
      <View className="flex-row items-stretch gap-3">
        <Panel
          title={t('stats.learnedTitle')}
          trailing={
            <InfoPopover
              label={t('stats.infoLabel', { title: t('stats.learnedTitle') })}
            >
              {t('stats.info.learned')}
            </InfoPopover>
          }
          className="flex-[2]"
        >
          <SegmentedTabs
            label={t('stats.periodLabel')}
            size="small"
            value={period}
            onValueChange={(value) => setPeriod(value as Period)}
          >
            {periods.map((value) => (
              <SegmentedTabs.Tab key={value} value={value}>
                {t(`stats.${value}`)}
              </SegmentedTabs.Tab>
            ))}
          </SegmentedTabs>
          <View className="flex-row items-center justify-between gap-1">
            <Text variant="caption">{range}</Text>
            <Text variant="caption" className="text-muted-foreground">
              {t(totalKeys[period], { count: total })}
            </Text>
          </View>
          <BarChart
            bars={bars}
            accessibilityLabel={t(chartKeys[period], { count: total })}
          />
        </Panel>
        <Panel
          title={t('stats.wordsTotal', { count: partsTotal })}
          trailing={
            <InfoPopover
              label={t('stats.infoLabel', {
                title: t('stats.wordsTotal', { count: partsTotal }),
              })}
            >
              {t('stats.info.types')}
            </InfoPopover>
          }
          className="flex-1"
        >
          <RankedBars
            rows={partRows}
            accessibilityLabel={t('stats.chartParts', { count: partsTotal })}
          />
        </Panel>
      </View>
      <View className="flex-row items-stretch gap-3">
        <AccuracyPanel
          title={t('stats.successTitle')}
          info={t('stats.info.success')}
          data={data}
          pick="best"
          percentClassName="text-ring"
        />
        <AccuracyPanel
          title={t('stats.hardestTitle')}
          info={t('stats.info.challenge')}
          data={data}
          pick="hardest"
          percentClassName="text-highlight"
        />
      </View>
      <View className="flex-row gap-2">
        <StatTile
          className="px-2 py-4"
          variant="plain"
          tone="primary"
          value={
            practiceTime
              ? t('stats.minutes', { count: practiceTime.totalMinutes })
              : dash
          }
          label={t('stats.practiceTile')}
        />
        <StatTile
          className="px-2 py-4"
          variant="plain"
          tone="highlight"
          value={String(wordBankCounts(words).learned)}
          label={t('stats.learnedTile')}
        />
        <StatTile
          className="px-2 py-4"
          variant="plain"
          tone="success"
          value={dash}
          label={t('stats.speechTile')}
        />
      </View>
    </Screen>
  );
}

export { StatsScreen };
export type { PracticeTime, StatsScreenProps };
