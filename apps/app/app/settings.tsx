import { SettingsScreen } from '../src/features/settings/SettingsScreen';
import { useAppStore, useStartAppStore } from '../src/state/use-app-store';

export default function SettingsRoute() {
  useStartAppStore();
  const profile = useAppStore((state) => state.profile);
  const updateProfile = useAppStore((state) => state.updateProfile);

  if (!profile) return null;

  return (
    <SettingsScreen
      dailyGoal={profile.dailyGoal}
      onDailyGoalChange={(dailyGoal) => void updateProfile({ dailyGoal })}
      notificationsEnabled={profile.notificationsEnabled}
      onNotificationsEnabledChange={(notificationsEnabled) =>
        void updateProfile({ notificationsEnabled })
      }
      targetLanguage={profile.languages.targetLanguage}
      onTargetLanguageChange={(targetLanguage) =>
        void updateProfile({
          languages: { ...profile.languages, targetLanguage },
        })
      }
      nativeLanguage={profile.languages.nativeLanguage}
      onNativeLanguageChange={(nativeLanguage) =>
        void updateProfile({
          languages: { ...profile.languages, nativeLanguage },
        })
      }
      wordsPerLesson={profile.wordsPerLesson}
      onWordsPerLessonChange={(wordsPerLesson) =>
        void updateProfile({ wordsPerLesson })
      }
      digestTime={profile.digestTime}
      onDigestTimeChange={(digestTime) => void updateProfile({ digestTime })}
      digestSchedule={profile.digestSchedule}
      onDigestScheduleChange={(digestSchedule) =>
        void updateProfile({ digestSchedule })
      }
      wordChecks={profile.wordOfTheMoment ? profile.wordChecksPerDay : 0}
      onWordChecksChange={(wordChecks) =>
        void updateProfile(
          wordChecks === 0
            ? { wordOfTheMoment: false }
            : { wordOfTheMoment: true, wordChecksPerDay: wordChecks },
        )
      }
      appLanguage={profile.appLanguage}
      onAppLanguageChange={(appLanguage) => void updateProfile({ appLanguage })}
    />
  );
}
