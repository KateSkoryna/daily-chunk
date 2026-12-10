import type { Word } from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import type { NativeLanguage } from '@daily-chunk/languages';
import { View } from 'react-native';

import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { Icon } from '../../components/Icon/Icon';
import { ListGroup } from '../../components/ListGroup/ListGroup';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { TutorQuote } from '../../components/TutorQuote/TutorQuote';
import { WordTag } from '../../components/WordTag/WordTag';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import { displayedWord } from '../../lib/displayed-word';

type ReviewedWord = { word: Word; wasCorrect: boolean };

type ReviewDoneScreenProps = {
  results: ReviewedWord[];
  nativeLanguage: NativeLanguage;
  onHome: () => void;
};

type ResultGroupProps = {
  label: string;
  results: ReviewedWord[];
  nativeLanguage: NativeLanguage;
};

function ResultGroup({ label, results, nativeLanguage }: ResultGroupProps) {
  const { t } = useTranslation();
  if (results.length === 0) return null;

  return (
    <View className="gap-2">
      <SectionLabel>{label}</SectionLabel>
      <ListGroup>
        {results.map(({ word, wasCorrect }) => (
          <ListGroup.Row
            key={word.id}
            left={<WordTag word={word} className="min-w-14" />}
            right={
              <Icon
                name={wasCorrect ? 'check' : 'cross'}
                label={t(wasCorrect ? 'answer.correct' : 'answer.wrong')}
                className={wasCorrect ? 'text-success' : 'text-highlight'}
              />
            }
          >
            <Text variant="word-l">{displayedWord(word)}</Text>
            <Text variant="body-sm" className="text-foreground">
              {word.translations[nativeLanguage]}
            </Text>
          </ListGroup.Row>
        ))}
      </ListGroup>
    </View>
  );
}

function ReviewDoneScreen({
  results,
  nativeLanguage,
  onHome,
}: ReviewDoneScreenProps) {
  const { t } = useTranslation();
  const correct = results.filter(({ wasCorrect }) => wasCorrect);
  const wrong = results.filter(({ wasCorrect }) => !wasCorrect);

  return (
    <Screen className="gap-4">
      <GlitchTitle variant="display-l">{t('review.doneTitle')}</GlitchTitle>
      <Text variant="word-l">
        {t('review.score', { correct: correct.length, total: results.length })}
      </Text>
      <ResultGroup
        label={t('review.gotIt')}
        results={correct}
        nativeLanguage={nativeLanguage}
      />
      <ResultGroup
        label={t('review.notYet')}
        results={wrong}
        nativeLanguage={nativeLanguage}
      />
      <TutorQuote tabLabel={t('tutor.says')}>
        {t(
          wrong.length === 0
            ? 'review.finishedAllRight'
            : 'review.finishedSomeMissed',
        )}
      </TutorQuote>
      <View className="mt-auto">
        <Button onPress={onHome}>
          <Text>{t('review.backHome')}</Text>
        </Button>
      </View>
    </Screen>
  );
}

export { ReviewDoneScreen };
export type { ReviewDoneScreenProps, ReviewedWord };
