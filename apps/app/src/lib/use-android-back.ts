import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

export function useAndroidBack(onBack: () => void, isEnabled = true) {
  const currentOnBack = useRef(onBack);

  useEffect(() => {
    currentOnBack.current = onBack;
  }, [onBack]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android' || !isEnabled) return;
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          currentOnBack.current();
          return true;
        },
      );
      return () => subscription.remove();
    }, [isEnabled]),
  );
}
