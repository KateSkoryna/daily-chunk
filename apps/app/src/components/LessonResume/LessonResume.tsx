import { lessonTaskTypes } from '@daily-chunk/core';
import { View } from 'react-native';

import { LessonStepper } from '../LessonStepper/LessonStepper';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Text } from '../ui/text';

type LessonResumeProps = {
  label: string;
  percentLabel: string;
  doneSections: number;
  continueLabel: string;
  onContinue: () => void;
  moreLabel?: string;
  onOpenLessons?: () => void;
};

function LessonResume({
  label,
  percentLabel,
  doneSections,
  continueLabel,
  onContinue,
  moreLabel,
  onOpenLessons,
}: LessonResumeProps) {
  return (
    <View className="gap-2 border-2 border-input bg-card px-3 py-2.5">
      <LessonStepper
        variant="progress"
        total={lessonTaskTypes.length}
        current={doneSections}
        label={label}
        xpLabel={percentLabel}
      />
      <View className="flex-row items-center justify-between gap-3">
        <PressableFocus
          accessibilityRole="button"
          onPress={onContinue}
          className="min-h-touch justify-center"
        >
          <Text variant="ui" className="text-ring">
            {continueLabel}
          </Text>
        </PressableFocus>
        {moreLabel && onOpenLessons && (
          <PressableFocus
            accessibilityRole="link"
            onPress={onOpenLessons}
            className="min-h-touch justify-center"
          >
            <Text variant="ui" className="text-ring">
              {moreLabel}
            </Text>
          </PressableFocus>
        )}
      </View>
    </View>
  );
}

export { LessonResume };
export type { LessonResumeProps };
