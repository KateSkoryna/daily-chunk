import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { Button } from '../ui/button';
import { Text } from '../ui/text';

type TaskNavigatorProps = {
  canGoBack: boolean;
  canGoOn: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

function TaskNavigator({
  canGoBack,
  canGoOn,
  onPrevious,
  onNext,
}: TaskNavigatorProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-row flex-wrap items-center justify-center gap-2.5 tablet:justify-start">
      <Button variant="secondary" disabled={!canGoBack} onPress={onPrevious}>
        <Text>{t('lesson.previousTask')}</Text>
      </Button>
      <Button variant="secondary" disabled={!canGoOn} onPress={onNext}>
        <Text>{t('lesson.nextTask')}</Text>
      </Button>
    </View>
  );
}

export { TaskNavigator };
export type { TaskNavigatorProps };
