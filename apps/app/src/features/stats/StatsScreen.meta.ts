import type { ComponentMeta } from '../../components/meta';

export const statsScreenMeta = {
  name: 'StatsScreen',
  category: 'organism',
  description:
    'The Stats tab on one page: the title; a words learned bar chart with a Week, Month and Year switch (the days of this week, the weeks of this month, or the months of this year, with the period written above it) next to the words by part of speech; the Success and Challenge panels (part of speech, article and lesson task); and three tiles: practice minutes, learned words and speech. Every panel explains itself in an InfoPopover. The header and the tab bar belong to AppFrame.',
  spec: 'DESIGN.md §9.3, design/screens/Stats.dc.html',
  props: {
    words: 'All saved words',
    reviewLogs:
      'Every answer ever given, from lessons, reviews and boss rounds',
    lessons: 'All lessons, with their results for each section',
    targetLanguage: 'The language of the words, which gives the article words',
    nativeLanguage:
      'The language the person speaks; names the translate section',
    now: 'The current time; decides which week, month and year are shown',
    practiceTime:
      'Total minutes of practice, or nothing when time is not tracked',
  },
  states: ['week', 'month', 'year', 'no data'],
  relationships: {
    composedOf: [
      'Screen',
      'GlitchTitle',
      'SegmentedTabs',
      'Panel',
      'BarChart',
      'RankedBars',
      'InfoPopover',
      'StatTile',
    ],
    pairsWith: ['TabBar', 'HeaderStats'],
    usedIn: ['/(tabs)/stats'],
  },
  tokens: {
    color: ['ring', 'highlight', 'foreground', 'muted-foreground'],
    typography: ['caption', 'ui', 'display-btn'],
    spacing: ['1', '2', '3', '4'],
  },
  accessibility: [
    'The chart is one image named with the total',
    'The Week, Month and Year switch is a tab list with a name',
  ],
  aiHints: {
    useWhen: [
      'The route of the Stats tab, with the words, answers and lessons from the store',
    ],
    avoidWhen: ['Ranks and badges: that is Score'],
    invalid: [
      'Made-up minutes: they come from tracked time',
      'Hard-coded copy: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
