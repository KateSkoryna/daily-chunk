import { useTranslation } from '@daily-chunk/i18n';

import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { Screen } from '../../components/Screen/Screen';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';

type BossLoadFailedScreenProps = {
  onRetry: () => void;
  onHome: () => void;
};

function BossLoadFailedScreen({ onRetry, onHome }: BossLoadFailedScreenProps) {
  const { t } = useTranslation();

  return (
    <Screen className="gap-4">
      <GlitchTitle variant="display-l">{t('boss.title')}</GlitchTitle>
      <Text variant="word-l" role="alert">
        {t('boss.loadFailed')}
      </Text>
      <Button className="mt-auto" onPress={onRetry}>
        <Text>{t('boss.retry')}</Text>
      </Button>
      <Button variant="secondary" onPress={onHome}>
        <Text>{t('review.backHome')}</Text>
      </Button>
    </Screen>
  );
}

export { BossLoadFailedScreen };
export type { BossLoadFailedScreenProps };
