import { totalXp } from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';

import { LessonsScreen } from '../../src/features/lessons/LessonsScreen';
import { useMenu } from '../../src/features/navigation/menu-context';
import { useOpenLesson } from '../../src/lib/use-open-lesson';
import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

export default function LessonsTab() {
  useStartAppStore();
  const { t } = useTranslation();
  const { openMenu } = useMenu();
  const profile = useAppStore((state) => state.profile);
  const words = useAppStore((state) => state.words);
  const lessons = useAppStore((state) => state.lessons);
  const lesson = useOpenLesson();

  if (!profile) return null;

  return (
    <LessonsScreen
      xp={totalXp(lessons)}
      streak={profile.currentStreak}
      lessons={lessons}
      words={words}
      targetLanguage={profile.languages.targetLanguage}
      now={new Date()}
      notice={lesson.hasFailed ? t('lessons.openFailed') : undefined}
      onContinueLesson={lesson.open}
      onOpenMenu={openMenu}
    />
  );
}
