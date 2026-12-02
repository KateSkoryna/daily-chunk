import {
  finishedLessons,
  lessonAccuracy,
  lessonProgress,
  lessonTaskTypes,
  unfinishedLessons,
  type Lesson,
  type Word,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';
import type { TargetLanguage } from '@daily-chunk/languages';
import { useState } from 'react';
import { View } from 'react-native';

import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { HeaderStats } from '../../components/HeaderStats/HeaderStats';
import { LessonCard } from '../../components/LessonCard/LessonCard';
import { LessonStepper } from '../../components/LessonStepper/LessonStepper';
import { LessonWords } from '../../components/LessonWords/LessonWords';
import { LogoBadge } from '../../components/LogoBadge/LogoBadge';
import { Notice } from '../../components/Notice/Notice';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { TopBar } from '../../components/TopBar/TopBar';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import { daysSince } from '../../lib/local-date';
import { cn } from '../../lib/utils';

type LessonsScreenProps = {
  xp: number;
  streak: number;
  lessons: Lesson[];
  words: Word[];
  targetLanguage: TargetLanguage;
  now: Date;
  notice?: string;
  onContinueLesson: (lessonId: string) => void;
  onOpenMenu: () => void;
};

function LessonsScreen({
  xp,
  streak,
  lessons,
  words,
  targetLanguage,
  now,
  notice,
  onContinueLesson,
  onOpenMenu,
}: LessonsScreenProps) {
  const { t } = useTranslation();
  const [openLessonId, setOpenLessonId] = useState<string>();
  const [isWordListOpen, setIsWordListOpen] = useState(false);
  const unfinished = unfinishedLessons(lessons);
  const finished = finishedLessons(lessons);
  const total = lessonTaskTypes.length;
  const lastUnfinishedOnScreen =
    finished.length === 0 ? unfinished.at(-1)?.id : undefined;

  function toggleLesson(lessonId: string) {
    setIsWordListOpen(false);
    setOpenLessonId((current) => (current === lessonId ? undefined : lessonId));
  }

  function isOpenIn(group: Lesson[]) {
    return group.some(({ id }) => id === openLessonId);
  }

  function lessonWords(lesson: Lesson) {
    return lesson.wordIds.flatMap((wordId) => {
      const word = words.find(({ id }) => id === wordId);
      return word ? [word] : [];
    });
  }

  function whenFinished(lesson: Lesson) {
    const days = daysSince(
      lesson.completedAt ?? lesson.startedAt ?? now.toISOString(),
      now,
    );
    if (days <= 0) return t('lessons.today');
    if (days === 1) return t('lessons.yesterday');
    return t('lessons.daysAgo', { count: days });
  }

  function stats(lesson: Lesson) {
    const { done } = lessonProgress(lesson);
    const accuracy = lessonAccuracy(lesson);
    return (
      <LessonCard.Stats>
        <LessonCard.Stat
          label={t('lessons.sections')}
          value={t('lessons.sectionCount', { done, total })}
        />
        <LessonCard.Stat
          label={t('lessons.accuracy')}
          value={
            accuracy === undefined
              ? t('lessons.noAccuracy')
              : t('lessons.percent', { percent: accuracy })
          }
          tone="accuracy"
        />
        <LessonCard.Stat
          label={t('lessons.xp')}
          value={String(lesson.xpEarned)}
          tone="xp"
        />
      </LessonCard.Stats>
    );
  }

  function wordList(lesson: Lesson, placement: 'above' | 'below') {
    const listed = lessonWords(lesson);
    return {
      buttonLabel: t('lessons.wordsButton', { number: lesson.number }),
      title: t('lessons.wordsTitle', {
        number: lesson.number,
        words: t('lessons.wordCount', { count: listed.length }),
      }),
      words: listed,
      targetLanguage,
      placement,
      isOpen: isWordListOpen,
      onToggle: () => setIsWordListOpen((isOpen) => !isOpen),
    };
  }

  function unfinishedCard(lesson: Lesson) {
    const { done, percent } = lessonProgress(lesson);
    const isOpen = openLessonId === lesson.id;
    return (
      <LessonCard
        key={lesson.id}
        number={lesson.number}
        isOpen={isOpen}
        onToggle={() => toggleLesson(lesson.id)}
        head={
          <LessonStepper
            variant="progress"
            total={total}
            current={done}
            label={t('lesson.title', { number: lesson.number })}
            xpLabel={t('lessons.percent', { percent })}
          />
        }
      >
        {stats(lesson)}
        <LessonWords
          {...wordList(
            lesson,
            lesson.id === lastUnfinishedOnScreen ? 'above' : 'below',
          )}
        >
          <View className="flex-1">
            <Button size="compact" onPress={() => onContinueLesson(lesson.id)}>
              <Text>
                {done > 0
                  ? t('lessons.continueLesson')
                  : t('lessons.startLesson')}
              </Text>
            </Button>
          </View>
        </LessonWords>
      </LessonCard>
    );
  }

  function finishedCard(lesson: Lesson) {
    const isOpen = openLessonId === lesson.id;
    return (
      <LessonCard
        key={lesson.id}
        number={lesson.number}
        isOpen={isOpen}
        onToggle={() => toggleLesson(lesson.id)}
        head={
          <View className="gap-1">
            <Text variant="label-sm">
              {t('lesson.title', { number: lesson.number })}
            </Text>
            <Text variant="caption" className="text-muted-foreground">
              {t('lessons.finishedLine', {
                when: whenFinished(lesson),
                words: t('lessons.wordCount', {
                  count: lessonWords(lesson).length,
                }),
              })}
            </Text>
          </View>
        }
      >
        <LessonStepper
          variant="progress"
          total={total}
          current={total}
          label={t('lessons.sections')}
          xpLabel={t('lessons.sectionCount', { done: total, total })}
        />
        {stats(lesson)}
        <LessonWords {...wordList(lesson, 'above')}>
          <Text variant="ui" className="text-muted-foreground">
            {t('lessons.words')}
          </Text>
        </LessonWords>
      </LessonCard>
    );
  }

  return (
    <Screen className="gap-3">
      <View className="gap-1">
        <TopBar
          left={
            <TopBar.Action
              icon="menu"
              label={t('nav.menu')}
              onPress={onOpenMenu}
            />
          }
          center={<LogoBadge accessibilityLabel={t('app.name')} />}
          right={
            <HeaderStats
              xp={xp}
              xpLabel={t('stats.xp')}
              streakLabel={t('stats.streak', { count: streak })}
            />
          }
        />
        <GlitchTitle variant="display-l">{t('lessons.title')}</GlitchTitle>
      </View>
      {notice && <Notice>{notice}</Notice>}
      {lessons.length === 0 && (
        <Text variant="body" className="text-muted-foreground">
          {t('lessons.empty')}
        </Text>
      )}
      {unfinished.length > 0 && (
        <View className={cn('gap-2', isOpenIn(unfinished) && 'z-10')}>
          <SectionLabel>{t('lessons.notFinished')}</SectionLabel>
          {unfinished.map(unfinishedCard)}
        </View>
      )}
      {finished.length > 0 && (
        <View className={cn('gap-2', isOpenIn(finished) && 'z-10')}>
          <SectionLabel>{t('lessons.finished')}</SectionLabel>
          {finished.map(finishedCard)}
        </View>
      )}
    </Screen>
  );
}

export { LessonsScreen };
export type { LessonsScreenProps };
