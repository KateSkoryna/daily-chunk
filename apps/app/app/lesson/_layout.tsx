import {
  Stack,
  useNavigation,
  type NavigationAction,
  usePreventRemove,
  usePathname,
} from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { LeaveLessonDialog } from '../../src/features/navigation/LeaveLessonDialog';
import { LeaveSectionContext } from '../../src/lib/leave-section';
import { LessonPauseContext } from '../../src/lib/lesson-pause';
import { useAppStore } from '../../src/state/use-app-store';

export default function LessonLayout() {
  const navigation = useNavigation();
  const abandonLesson = useAppStore((state) => state.abandonLesson);
  const isSectionReward = useAppStore(
    (state) =>
      state.sectionReward !== undefined && !state.sectionReward.lessonEnd,
  );
  const isDoneScreen = usePathname() === '/lesson/done' && !isSectionReward;
  const [askedAction, setAskedAction] = useState<NavigationAction | null>(null);
  const [leavingAction, setLeavingAction] = useState<NavigationAction | null>(
    null,
  );

  const hasOpenLesson = useAppStore((state) =>
    state.lessons.some((lesson) => lesson.completedAt === null),
  );
  const [isLeaving, setIsLeaving] = useState(false);
  const [hasLeaveFailed, setHasLeaveFailed] = useState(false);
  const [leaveSection, setLeaveSection] = useState<(() => void) | null>(null);
  const askToLeaveSection = useCallback(
    (leave: () => void) => setLeaveSection(() => leave),
    [],
  );

  usePreventRemove(
    !isDoneScreen && leavingAction === null && (hasOpenLesson || isLeaving),
    ({ data }) => {
      if (isLeaving) return;
      setLeaveSection(null);
      setHasLeaveFailed(false);
      setAskedAction(data.action);
    },
  );

  async function leaveLesson() {
    const action = askedAction;
    setIsLeaving(true);
    setHasLeaveFailed(false);
    try {
      await abandonLesson();
      setLeavingAction(action);
    } catch {
      setHasLeaveFailed(true);
      setAskedAction(action);
    } finally {
      setIsLeaving(false);
    }
  }

  useEffect(() => {
    if (leavingAction) {
      navigation.dispatch(leavingAction);
    }
  }, [leavingAction, navigation]);

  return (
    <>
      <LessonPauseContext.Provider
        value={
          askedAction !== null ||
          isLeaving ||
          leavingAction !== null ||
          leaveSection !== null
        }
      >
        <LeaveSectionContext.Provider value={askToLeaveSection}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="done" options={{ animation: 'none' }} />
          </Stack>
        </LeaveSectionContext.Provider>
      </LessonPauseContext.Provider>
      <LeaveLessonDialog
        scope="section"
        isOpen={leaveSection !== null}
        onLeave={() => leaveSection?.()}
        onClose={() => setLeaveSection(null)}
      />
      <LeaveLessonDialog
        isOpen={askedAction !== null}
        hasFailed={hasLeaveFailed}
        onLeave={leaveLesson}
        onClose={() => setAskedAction(null)}
      />
    </>
  );
}
