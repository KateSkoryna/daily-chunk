import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useAppStore, useStartAppStore } from '../../src/state/use-app-store';

export default function SeedLessons() {
  if (process.env.EXPO_PUBLIC_ENABLE_SEED !== '1') return <Redirect href="/" />;
  return <SeedLessonsPage />;
}

function SeedLessonsPage() {
  useStartAppStore();
  const status = useAppStore((state) => state.status);
  const addFinishedLessons = useAppStore((state) => state.addFinishedLessons);
  const [isDone, setIsDone] = useState(false);

  return (
    <View className="flex-1 gap-4 px-gutter pb-screen-bottom pt-14">
      <Text className="font-display text-display-l text-foreground">
        Seed lessons
      </Text>
      <Pressable
        accessibilityRole="button"
        disabled={status !== 'ready'}
        className="h-button items-center justify-center bg-primary"
        onPress={() => {
          addFinishedLessons(4).then(() => setIsDone(true));
        }}
      >
        <Text className="font-display text-display-btn text-primary-foreground">
          Add 4 finished lessons
        </Text>
      </Pressable>
      {isDone ? (
        <Text className="font-content text-body text-foreground">
          4 lessons added
        </Text>
      ) : null}
    </View>
  );
}
