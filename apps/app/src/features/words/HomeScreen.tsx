import { useTranslation } from '@daily-chunk/i18n';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { BossRoundProgress } from '../../components/BossRoundProgress/BossRoundProgress';
import { filledWords, type WordField } from '../../lib/word-fields';
import { Notice } from '../../components/Notice/Notice';
import { PressableFocus } from '../../components/PressableFocus/PressableFocus';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { WordFields } from '../../components/WordFields/WordFields';
import { TutorQuote } from '../../components/TutorQuote/TutorQuote';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';

type HomeScreenProps = {
  dueForReviewCount: number;
  bossRound: { lessonsDone: number; lessonsTotal: number };
  words: WordField[];
  minimumWords: number;
  maxWords: number;
  notice?: string;
  lessonResume?: ReactNode;
  onWordsChange: (words: WordField[]) => void;
  onWordsLeftOut: (count: number) => void;
  onOpenReview: () => void;
  onOpenBossRound: () => void;
  onStartBossRound: () => void;
  onCheckWords: () => void;
};

function HomeScreen({
  dueForReviewCount,
  bossRound,
  words,
  minimumWords,
  maxWords,
  notice,
  lessonResume,
  onWordsChange,
  onWordsLeftOut,
  onOpenReview,
  onOpenBossRound,
  onStartBossRound,
  onCheckWords,
}: HomeScreenProps) {
  const { t } = useTranslation();
  const wordCount = filledWords(words).length;
  const { lessonsDone, lessonsTotal } = bossRound;

  return (
    <Screen className="gap-3 tablet:gap-6">
      <TutorQuote size="compact" tabLabel={t('home.chunkEncouragement')}>
        {t('home.chunkLine')}
        {'\n\n'}
        {t('home.chunkJoke')}
      </TutorQuote>
      {lessonResume}
      <BossRoundProgress
        lessonsDone={lessonsDone}
        lessonsTotal={lessonsTotal}
        onOpen={onOpenBossRound}
        onStart={onStartBossRound}
      />
      <View className="gap-2">
        <SectionLabel>{t('home.addWords')}</SectionLabel>
        <WordFields
          words={words}
          minFields={minimumWords}
          maxFields={maxWords}
          onChange={onWordsChange}
          onWordsLeftOut={onWordsLeftOut}
        />
        {notice && <Notice>{notice}</Notice>}
        <View className="flex-row items-center justify-between">
          <Text variant="caption" className="uppercase">
            {t('home.wordCount', {
              count: wordCount,
              max: maxWords,
              min: minimumWords,
            })}
          </Text>
          {dueForReviewCount > 0 ? (
            <PressableFocus
              accessibilityRole="link"
              onPress={onOpenReview}
              className="justify-center"
            >
              <Text variant="caption" className="uppercase text-ring">
                {t('home.dueForReview', { count: dueForReviewCount })}
              </Text>
            </PressableFocus>
          ) : null}
        </View>
      </View>
      <View className="mt-auto">
        <Button disabled={wordCount < minimumWords} onPress={onCheckWords}>
          <Text>{t('home.checkWords')}</Text>
        </Button>
      </View>
    </Screen>
  );
}

export { HomeScreen };
export type { HomeScreenProps };
