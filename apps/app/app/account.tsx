import { finishedLessons } from '@daily-chunk/core';
import { useState } from 'react';

import { AccountScreen } from '../src/features/account/AccountScreen';
import { useAppStore, useStartAppStore } from '../src/state/use-app-store';

export default function AccountRoute() {
  useStartAppStore();
  const profile = useAppStore((state) => state.profile);
  const lessons = useAppStore((state) => state.lessons);
  const updateProfile = useAppStore((state) => state.updateProfile);
  const [nameDraft, setNameDraft] = useState<string | null>(null);

  if (!profile) return null;

  return (
    <AccountScreen
      memberSince={profile.createdAt}
      lessonCount={finishedLessons(lessons).length}
      name={nameDraft ?? profile.name}
      onNameChange={(name) => {
        setNameDraft(name);
        void updateProfile({ name });
      }}
      email={null}
      sex={profile.sex}
      onSexChange={(sex) => void updateProfile({ sex })}
      level={profile.level}
      onLevelChange={(level) => void updateProfile({ level })}
    />
  );
}
