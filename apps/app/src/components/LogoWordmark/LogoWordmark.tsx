import { useTranslation } from '@daily-chunk/i18n';
import { View } from 'react-native';

import { GlitchTitle } from '../GlitchTitle/GlitchTitle';
import { LogoBadge } from '../LogoBadge/LogoBadge';

function LogoWordmark() {
  const { t } = useTranslation();

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('app.name')}
      className="flex-row items-center gap-2"
    >
      <View aria-hidden importantForAccessibility="no-hide-descendants">
        <GlitchTitle
          variant="display-btn-sm"
          className="uppercase tracking-wordmark"
        >
          {t('app.nameFirst')}
        </GlitchTitle>
      </View>
      <View aria-hidden importantForAccessibility="no-hide-descendants">
        <LogoBadge accessibilityLabel="" />
      </View>
      <View aria-hidden importantForAccessibility="no-hide-descendants">
        <GlitchTitle
          variant="display-btn-sm"
          className="uppercase tracking-wordmark"
        >
          {t('app.nameLast')}
        </GlitchTitle>
      </View>
    </View>
  );
}

export { LogoWordmark };
