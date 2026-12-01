import { useTranslation } from '@daily-chunk/i18n';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';

import { Notice } from '../Notice/Notice';
import { Button } from '../ui/button';
import { Text } from '../ui/text';

const doubleTapMilliseconds = 400;

type SectionContinueProps = {
  isReady: boolean;
  hasFailed: boolean;
  onContinue: () => void;
};

function SectionContinue({
  isReady,
  hasFailed,
  onContinue,
}: SectionContinueProps) {
  const { t } = useTranslation();
  const readySince = useRef(Infinity);

  useEffect(() => {
    readySince.current = isReady ? Date.now() : Infinity;
  }, [isReady]);

  return (
    <View className="gap-4">
      {hasFailed ? <Notice>{t('lesson.somethingFailed')}</Notice> : null}
      <Button
        disabled={!isReady}
        onPress={() => {
          if (Date.now() - readySince.current >= doubleTapMilliseconds) {
            onContinue();
          }
        }}
      >
        <Text>{t('common.continue')}</Text>
      </Button>
    </View>
  );
}

export { SectionContinue };
export type { SectionContinueProps };
