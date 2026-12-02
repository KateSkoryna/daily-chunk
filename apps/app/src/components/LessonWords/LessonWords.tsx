import type { Word } from '@daily-chunk/core';
import type { TargetLanguage } from '@daily-chunk/languages';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Icon } from '../Icon/Icon';
import { Noun } from '../Noun/Noun';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { Text, TextClassContext } from '../ui/text';

type LessonWordsPlacement = 'above' | 'below';

const placementClasses = {
  above: 'bottom-full mb-2',
  below: 'top-full mt-2',
} satisfies Record<LessonWordsPlacement, string>;

type LessonWordsProps = {
  buttonLabel: string;
  title: string;
  words: Word[];
  targetLanguage: TargetLanguage;
  placement: LessonWordsPlacement;
  isOpen: boolean;
  onToggle: () => void;
  children?: ReactNode;
};

function LessonWords({
  buttonLabel,
  title,
  words,
  targetLanguage,
  placement,
  isOpen,
  onToggle,
  children,
}: LessonWordsProps) {
  return (
    <View
      className={cn('relative flex-row items-center gap-3', isOpen && 'z-10')}
    >
      <TextClassContext.Provider
        value={isOpen ? 'text-ring' : 'text-foreground'}
      >
        <PressableFocus
          accessibilityRole="button"
          accessibilityLabel={buttonLabel}
          aria-expanded={isOpen}
          onPress={onToggle}
          className={cn(
            'size-touch items-center justify-center border-2',
            isOpen ? 'border-ring' : 'border-input',
          )}
        >
          <Icon name="book" decorative />
        </PressableFocus>
      </TextClassContext.Provider>
      {children}
      {isOpen && (
        <View
          role="group"
          accessibilityLabel={title}
          className={cn(
            'absolute inset-x-0 gap-2 border-2 border-ring bg-popover p-3',
            placementClasses[placement],
          )}
        >
          <Text variant="caption" className="text-muted-foreground">
            {title}
          </Text>
          {words.map((word) =>
            word.gender ? (
              <Noun
                key={word.id}
                gender={word.gender}
                targetLanguage={targetLanguage}
                variant="option"
              >
                {word.lemma}
              </Noun>
            ) : (
              <Text key={word.id} variant="option">
                {word.lemma}
              </Text>
            ),
          )}
        </View>
      )}
    </View>
  );
}

export { LessonWords };
export type { LessonWordsPlacement, LessonWordsProps };
