import { useTranslation } from '@daily-chunk/i18n';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '../src/features/navigation/PlaceholderScreen';
import {
  isPageName,
  pageTitleKeys,
} from '../src/features/navigation/page-titles';

export default function PagePlaceholder() {
  const { t } = useTranslation();
  const { page } = useLocalSearchParams<{ page: string }>();

  if (!isPageName(page)) {
    return <Redirect href="/" />;
  }

  return <PlaceholderScreen title={t(pageTitleKeys[page])} />;
}
