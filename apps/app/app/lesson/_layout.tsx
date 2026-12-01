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

  const [leaveSection, setLeaveSection] = useState<(() => void) | null>(null);
  const askToLeaveSection = useCallback(
    (leave: () => void) => setLeaveSection(() => leave),
    [],
  );

  usePreventRemove(!isDoneScreen && leavingAction === null, ({ data }) =>
    setAskedAction(data.action),
  );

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
        onLeave={async () => {
          try {
            await abandonLesson();
          } finally {
            setLeavingAction(askedAction);
          }
        }}
        onClose={() => setAskedAction(null)}
      />
    </>
  );
}
