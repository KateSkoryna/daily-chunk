import { useTranslation } from '@daily-chunk/i18n';

import { PlaceholderScreen } from './PlaceholderScreen';

type TabPlaceholderProps = {
  titleKey: 'nav.home' | 'nav.lessons' | 'nav.score' | 'nav.stats';
};

function TabPlaceholder({ titleKey }: TabPlaceholderProps) {
  const { t } = useTranslation();

  return <PlaceholderScreen title={t(titleKey)} />;
}

export { TabPlaceholder };
export type { TabPlaceholderProps };
