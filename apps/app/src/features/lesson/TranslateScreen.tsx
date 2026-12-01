import type { Word } from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import type { NativeLanguage, TargetLanguage } from '@daily-chunk/languages';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AnswerFeedback } from '../../components/AnswerFeedback/AnswerFeedback';
import { CorrectionSentence } from '../../components/CorrectionSentence/CorrectionSentence';
import { Icon } from '../../components/Icon/Icon';
import { LessonHeader } from '../../components/LessonHeader/LessonHeader';
import { Notice } from '../../components/Notice/Notice';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { Textarea } from '../../components/Textarea/Textarea';
import { TaskNavigator } from '../../components/TaskNavigator/TaskNavigator';
import { TopBar } from '../../components/TopBar/TopBar';
import { WordTag } from '../../components/WordTag/WordTag';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import { lessonStep } from '../../lib/lesson-step';
import { splitAroundWord } from '../../lib/split-around-word';

type TranslateFeedback =
  | { status: 'correct' }
  | {
      status: 'almost';
      wrongWord: string;
      rightWord: string;
      corrected: string;
      explanation: string;
    };

type TranslateScreenProps = {
  continueButton?: ReactNode;
  lessonNumber: number;
  xp: number;
  nativeLanguage: NativeLanguage;
  targetLanguage: TargetLanguage;
  prompt: string;
  sentenceNumber: number;
  sentenceCount: number;
  isLast: boolean;
  isSentenceChecked: boolean;
  wordsToUse: Word[];
  answer: string;
  feedback: TranslateFeedback | null;
  isChecking: boolean;
  hasCheckFailed: boolean;
  taskNames: string[];
  doneSteps?: number[];
  onTaskSelect: (step: number) => void;
  onAnswerChange: (text: string) => void;
  onBack: () => void;
  onClose: () => void;
  onCheck: () => void;
  onPreviousSentence: () => void;
  onNextSentence: () => void;
};

function WordToUse({ word }: { word: Word }) {
  return (
    <View className="flex-row items-center gap-2">
      <WordTag word={word} />
      <Text variant="option">{word.lemma}</Text>
    </View>
  );
}

function Feedback({
  feedback,
  answer,
}: {
  feedback: TranslateFeedback;
  answer: string;
}) {
  const { t } = useTranslation();

  if (feedback.status === 'correct') {
    return (
      <AnswerFeedback
        status="correct"
        tabLabel={t('translate.verdict.correct')}
      >
        <Text>{answer}</Text>
      </AnswerFeedback>
    );
  }

  const { wrongWord, rightWord, corrected, explanation } = feedback;
  const parts =
    wrongWord && rightWord ? splitAroundWord(answer, wrongWord) : null;

  return (
    <AnswerFeedback status="almost" tabLabel={t('translate.verdict.almost')}>
      {parts ? (
        <CorrectionSentence
          before={parts.before}
          wrongWord={wrongWord}
          rightWord={rightWord}
          after={parts.after}
          accessibilityLabel={t('translate.correctionLabel', {
            sentence: `${parts.before}${rightWord}${parts.after}`,
            wrong: wrongWord,
            right: rightWord,
          })}
        />
      ) : (
        <Text>{t('translate.rightAnswer', { sentence: corrected })}</Text>
      )}
      <Text variant="caption">{explanation}</Text>
    </AnswerFeedback>
  );
}

function TranslateScreen({
  continueButton,
  lessonNumber,
  xp,
  nativeLanguage,
  targetLanguage,
  prompt,
  sentenceNumber,
  sentenceCount,
  isLast,
  isSentenceChecked,
  wordsToUse,
  answer,
  feedback,
  isChecking,
  hasCheckFailed,
  taskNames,
  doneSteps,
  onTaskSelect,
  onAnswerChange,
  onBack,
  onClose,
  onCheck,
  onPreviousSentence,
  onNextSentence,
}: TranslateScreenProps) {
  const { t } = useTranslation();
  const step = lessonStep('translate');

  return (
    <Screen className="gap-4">
      <LessonHeader
        left={
          <TopBar.Action
            icon="back"
            label={t('common.back')}
            onPress={onBack}
          />
        }
        right={
          <TopBar.Action
            icon="cross"
            iconPosition="end"
            label={t('lesson.quit')}
            onPress={onClose}
          />
        }
        lessonLabel={t('lesson.title', { number: lessonNumber })}
        stepLabel={t('lesson.stepLabel', {
          step: step.label,
          task: t('lesson.tasks.translate', {
            from: nativeLanguage.toUpperCase(),
            to: targetLanguage.toUpperCase(),
          }),
        })}
        xpLabel={t('lesson.xpEarned', { count: xp })}
        stepCount={step.count}
        currentStep={step.current}
        stepNames={taskNames}
        doneSteps={doneSteps}
        onStepSelect={onTaskSelect}
      />
      <View className="gap-2.5">
        <SectionLabel>
          {t('translate.sentence', {
            current: sentenceNumber,
            total: sentenceCount,
          })}
        </SectionLabel>
        <View className="border-2 border-border bg-card p-3.5">
          <Text variant="reading">{prompt}</Text>
        </View>
      </View>
      {wordsToUse.length > 0 ? (
        <View className="flex-row flex-wrap items-center gap-2">
          <Text variant="ui" className="text-muted-foreground">
            {t('translate.use')}
          </Text>
          {wordsToUse.map((word) => (
            <WordToUse key={word.id} word={word} />
          ))}
        </View>
      ) : null}
      <Textarea
        value={answer}
        onChangeText={onAnswerChange}
        accessibilityLabel={t('translate.answerLabel')}
        readOnly={isChecking}
      />
      {hasCheckFailed ? <Notice>{t('lesson.somethingFailed')}</Notice> : null}
      {feedback ? <Feedback feedback={feedback} answer={answer} /> : null}
      <View className="flex-row items-center justify-center gap-2.5 tablet:justify-start">
        <Button
          variant="secondary"
          disabled={answer.trim() === '' || isChecking || feedback !== null}
          onPress={onCheck}
        >
          <Icon name="check" decorative />
          <Text>{t('translate.check')}</Text>
        </Button>
      </View>
      <TaskNavigator
        canGoBack={sentenceNumber > 1 && !isChecking}
        canGoOn={isSentenceChecked && !isLast && !isChecking}
        onPrevious={onPreviousSentence}
        onNext={onNextSentence}
      />
      {continueButton ? (
        <View className="mt-auto">{continueButton}</View>
      ) : null}
    </Screen>
  );
}

export { TranslateScreen };
export type { TranslateFeedback, TranslateScreenProps };
