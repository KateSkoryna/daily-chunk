import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { Screen } from '../../components/Screen/Screen';
import { Text } from '../../components/ui/text';

type PlaceholderScreenProps = { title: string };

function PlaceholderScreen({ title }: PlaceholderScreenProps) {
  const { t } = useTranslation();

  return (
    <Screen className="gap-section">
      <View className="gap-4">
        <GlitchTitle variant="display-l">{title}</GlitchTitle>
        <Text variant="body" className="text-muted-foreground">
          {t('placeholder.comingSoon')}
        </Text>
      </View>
    </Screen>
  );
}

export { PlaceholderScreen };
export type { PlaceholderScreenProps };
