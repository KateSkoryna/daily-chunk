import {
  accuracyByPartOfSpeech,
  accuracyBySection,
  articleAccuracy,
  strongest,
  weakest,
  type Accuracy,
  type Lesson,
  type ReviewLog,
  type Word,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import {
  getTargetLanguagePack,
  type NativeLanguage,
  type TargetLanguage,
} from '@daily-chunk/languages';

const hardSpotViews = ['partOfSpeech', 'article', 'section'] as const;

type HardSpotView = (typeof hardSpotViews)[number];

type HardSpotData = {
  words: Word[];
  reviewLogs: ReviewLog[];
  lessons: Lesson[];
  targetLanguage: TargetLanguage;
  nativeLanguage: NativeLanguage;
};

type HardSpot = Accuracy<string> & { name: string };

function useHardSpots(
  view: HardSpotView,
  { words, reviewLogs, lessons, targetLanguage, nativeLanguage }: HardSpotData,
): {
  spots: HardSpot[];
  hardest: HardSpot | undefined;
  best: HardSpot | undefined;
} {
  const { t } = useTranslation();
  const { articles, pluralTagLabel } = getTargetLanguagePack(targetLanguage);

  const spots: HardSpot[] =
    view === 'partOfSpeech'
      ? accuracyByPartOfSpeech(reviewLogs, words).map((accuracy) => ({
          ...accuracy,
          name: t(`stats.partsOfSpeech.${accuracy.key}`),
        }))
      : view === 'article'
        ? articleAccuracy(reviewLogs, words).map((accuracy) => ({
            ...accuracy,
            name:
              accuracy.key === 'plural'
                ? pluralTagLabel
                : articles[accuracy.key],
          }))
        : accuracyBySection(lessons).map((accuracy) => ({
            ...accuracy,
            name: t(`lesson.tasks.${accuracy.key}`, {
              from: nativeLanguage.toUpperCase(),
              to: targetLanguage.toUpperCase(),
            }),
          }));

  const hardestKey = weakest(spots);
  const bestKey = strongest(spots);
  const hardest = spots.find((spot) => spot.key === hardestKey);
  const best = spots.find((spot) => spot.key === bestKey);
  const isOnlyOneGroup = hardest !== undefined && hardest === best;
  const isMostlyRight = (best?.percent ?? 0) >= 50;

  return {
    spots,
    hardest: isOnlyOneGroup && isMostlyRight ? undefined : hardest,
    best: isOnlyOneGroup && !isMostlyRight ? undefined : best,
  };
}

export { hardSpotViews, useHardSpots };
export type { HardSpot, HardSpotData, HardSpotView };
