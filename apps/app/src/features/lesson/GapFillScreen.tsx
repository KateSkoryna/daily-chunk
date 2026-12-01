import { areAllGapsPicked, type GapKind } from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { GapFill } from '../../components/GapFill/GapFill';
import { LessonHeader } from '../../components/LessonHeader/LessonHeader';
import { OptionGrid } from '../../components/OptionGrid/OptionGrid';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { TipButton } from '../../components/TipButton/TipButton';
import { TipCard } from '../../components/TipCard/TipCard';
import { TopBar } from '../../components/TopBar/TopBar';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import { lessonStep } from '../../lib/lesson-step';

type GapFillExercise = {
  kind: GapKind;
  before: string;
  after: string;
  answer: string;
  options: string[];
  hint: string;
};

type GapFillScreenProps = {
  continueButton?: ReactNode;
  lessonNumber: number;
  xp: number;
  exercises: GapFillExercise[];
  choices: (string | null)[];
  isChecked: boolean;
  taskNames: string[];
  doneSteps?: number[];
  onTaskSelect: (step: number) => void;
  onChoose: (index: number, option: string) => void;
  onBack: () => void;
  onClose: () => void;
  onCheck: () => void;
};

type ExerciseProps = {
  exercise: GapFillExercise;
  number: number;
  choice: string | null;
  isChecked: boolean;
  isHintOpen: boolean;
  groupLabel: string;
  onChoose: (option: string) => void;
  onHintToggle: () => void;
};

const optionColumns = { article: 3, word: 2 } satisfies Record<GapKind, 2 | 3>;

function Exercise({
  exercise,
  number,
  choice,
  isChecked,
  isHintOpen,
  groupLabel,
  onChoose,
  onHintToggle,
}: ExerciseProps) {
  const { t } = useTranslation();
  const blankStatus = !isChecked
    ? 'open'
    : choice === exercise.answer
      ? 'correct'
      : 'wrong';

  return (
    <GapFill
      before={exercise.before}
      after={exercise.after}
      answer={choice}
      status={blankStatus}
      blankLabel={t('gapFill.blank')}
      aside={
        <TipButton
          label={t('gapFill.showHint', { number })}
          isOpen={isHintOpen}
          onToggle={onHintToggle}
        />
      }
      overlay={
        isHintOpen && <TipCard title={t('gapFill.hint')} tip={exercise.hint} />
      }
    >
      <OptionGrid
        options={exercise.options}
        value={choice}
        onSelect={onChoose}
        correctAnswer={isChecked ? exercise.answer : undefined}
        columns={optionColumns[exercise.kind]}
        accessibilityLabel={groupLabel}
      />
    </GapFill>
  );
}

function GapFillScreen({
  continueButton,
  lessonNumber,
  xp,
  exercises,
  choices,
  isChecked,
  taskNames,
  doneSteps,
  onTaskSelect,
  onChoose,
  onBack,
  onClose,
  onCheck,
}: GapFillScreenProps) {
  const { t } = useTranslation();
  const step = lessonStep('gap-fill');
  const [openHintIndex, setOpenHintIndex] = useState<number | null>(null);
  const isAnswered = areAllGapsPicked(exercises, choices);
  const numbered = exercises.map((exercise, index) => ({
    exercise,
    index,
    number: index + 1,
  }));
  const sections: {
    kind: GapKind;
    label: string;
    groupLabel: (number: number) => string;
  }[] = [
    {
      kind: 'article',
      label: t('gapFill.articleSection'),
      groupLabel: (number: number) => t('gapFill.pickArticleFor', { number }),
    },
    {
      kind: 'word',
      label: t('gapFill.wordSection'),
      groupLabel: (number: number) => t('gapFill.pickWordFor', { number }),
    },
  ];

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
          task: t('lesson.tasks.gap-fill'),
        })}
        xpLabel={t('lesson.xpEarned', { count: xp })}
        stepCount={step.count}
        currentStep={step.current}
        stepNames={taskNames}
        doneSteps={doneSteps}
        onStepSelect={onTaskSelect}
      />
      {sections.map((section, sectionIndex) => {
        const items = numbered.filter(
          ({ exercise }) => exercise.kind === section.kind,
        );
        if (items.length === 0) return null;
        return (
          <View
            key={section.kind}
            className={
              sectionIndex > 0 ? 'gap-5 border-t-2 border-border pt-4' : 'gap-5'
            }
          >
            <SectionLabel>{section.label}</SectionLabel>
            {items.map(({ exercise, index, number }) => (
              <Exercise
                key={index}
                exercise={exercise}
                number={number}
                choice={choices[index] ?? null}
                isChecked={isChecked}
                isHintOpen={openHintIndex === index}
                groupLabel={section.groupLabel(number)}
                onChoose={(option) => onChoose(index, option)}
                onHintToggle={() =>
                  setOpenHintIndex(openHintIndex === index ? null : index)
                }
              />
            ))}
          </View>
        );
      })}
      <View className="mt-auto">
        {isChecked ? (
          continueButton
        ) : (
          <Button disabled={!isAnswered} onPress={onCheck}>
            <Text>{t('gapFill.check')}</Text>
          </Button>
        )}
      </View>
    </Screen>
  );
}

export { GapFillScreen };
export type { GapFillExercise, GapFillScreenProps };
