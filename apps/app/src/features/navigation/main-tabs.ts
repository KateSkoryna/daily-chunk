import type { TabBarTab } from '../../components/TabBar/TabBar';
import type { Translate } from '../../lib/story-text';

export const mainTabHrefs = {
  index: '/',
  lessons: '/lessons',
  score: '/score',
  stats: '/stats',
} as const;

export type MainTabKey = keyof typeof mainTabHrefs;

export function mainTabs(t: Translate): TabBarTab[] {
  return [
    { key: 'index', label: t('nav.home'), icon: 'home' },
    { key: 'lessons', label: t('nav.lessons'), icon: 'book' },
    { key: 'score', label: t('nav.score'), icon: 'trophy' },
    { key: 'stats', label: t('nav.stats'), icon: 'chart' },
  ];
}
