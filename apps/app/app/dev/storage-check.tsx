import type { Lesson, Profile } from '@daily-chunk/core';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { demoProfile } from '../../src/mocks/profile';
import { getStorage } from '../../src/storage/app-storage';

export default function StorageCheck() {
  const [loaded, setLoaded] = useState<Profile | undefined | 'loading'>(
    'loading',
  );
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [reviewLogCount, setReviewLogCount] = useState<number>();
  const [errorMessage, setErrorMessage] = useState<string>();

  const saveProfile = async () => {
    try {
      const storage = await getStorage();
      await storage.profile.save(demoProfile);
      setLoaded(await storage.profile.get());
    } catch (error) {
      setErrorMessage(String(error));
    }
  };

  useEffect(() => {
    getStorage()
      .then((storage) => storage.profile.get())
      .then(setLoaded)
      .then(getStorage)
      .then((storage) => storage.lessons.list())
      .then(setLessons)
      .then(getStorage)
      .then((storage) => storage.reviewLogs.list())
      .then((logs) => setReviewLogCount(logs.length))
      .catch((error: unknown) => setErrorMessage(String(error)));
  }, []);

  return (
    <View className="flex-1 gap-4 px-gutter pb-screen-bottom pt-14">
      <Text className="font-display text-display-l text-foreground">
        Storage check
      </Text>
      <Text className="font-content text-body text-muted-foreground">
        {errorMessage
          ? `error: ${errorMessage}`
          : loaded === 'loading'
            ? 'loading'
            : loaded
              ? `profile: ${loaded.id}, streak ${loaded.currentStreak}, ${loaded.languages.nativeLanguage} to ${loaded.languages.targetLanguage}`
              : 'profile: none'}
      </Text>
      {reviewLogCount === undefined ? null : (
        <Text className="font-content text-body text-muted-foreground">
          {`review logs: ${reviewLogCount}`}
        </Text>
      )}
      {lessons.map((lesson) => (
        <Text
          key={lesson.id}
          className="font-content text-body text-muted-foreground"
        >
          {`lesson: ${lesson.id}${Object.entries(lesson.taskResults)
            .map(
              ([task, result]) => ` ${task} ${result.correct}/${result.total}`,
            )
            .join('')}`}
        </Text>
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={saveProfile}
        className="min-h-touch items-center justify-center bg-primary px-4"
      >
        <Text className="font-display text-display-btn text-primary-foreground">
          Save demo profile
        </Text>
      </Pressable>
    </View>
  );
}
