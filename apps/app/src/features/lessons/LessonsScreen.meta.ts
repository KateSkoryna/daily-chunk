import type { ComponentMeta } from '../../components/meta';

export const lessonsScreenMeta = {
  name: 'LessonsScreen',
  category: 'organism',
  description:
    'The Lessons tab: the stats, the title and every lesson as a LessonCard, unfinished lessons first (the last opened on top), then finished ones (the newest on top), each group under its section label. One card is open at a time; an open unfinished lesson ends with Continue lesson, the one primary button. The words of the open lesson open from the book button, below it, or above it for a finished lesson and for the last lesson on the screen. Leaving the tab and coming back closes every card. With no lessons a short line says how to start one. The tab bar belongs to the navigation layout.',
  spec: 'DESIGN.md §9.3, design/screens LessonsClosed, LessonsUnfinishedOpen, LessonsUnfinishedWords, LessonsFinishedOpen, LessonsFinishedWords',
  props: {
    xp: 'Total XP of the finished lessons',
    streak: 'Days in a row',
    lessons: 'Every lesson from the store',
    words: 'Every word, to list the words of a lesson',
    targetLanguage: 'The language being learned, for the articles',
    now: 'The current time, to say when a lesson was finished',
    notice: 'Optional message, for example that a lesson could not be opened',
    onContinueLesson: 'Called with the id of the lesson to go back into',
    onOpenMenu: 'Called by the menu action',
  },
  states: [
    'no lessons',
    'all closed',
    'unfinished lesson open',
    'finished lesson open',
    'words open',
    'notice',
  ],
  relationships: {
    composedOf: [
      'Screen',
      'TopBar',
      'LogoBadge',
      'HeaderStats',
      'GlitchTitle',
      'SectionLabel',
      'LessonCard',
      'LessonStepper',
      'LessonWords',
      'Notice',
      'Button',
    ],
    pairsWith: ['TabBar', 'HomeScreen'],
    usedIn: ['/(tabs)/lessons'],
  },
  tokens: {
    color: ['muted-foreground'],
    typography: ['body', 'label-sm', 'caption', 'ui'],
    spacing: ['1', '2', '3'],
  },
  accessibility: [
    'Every lesson head is a button that says whether it is open',
    'The open lesson’s primary button and the book button have names from i18n',
  ],
  aiHints: {
    useWhen: ['The route of the Lessons tab, with data from the store'],
    avoidWhen: ['The lesson the person is in: that is the lesson overview'],
    invalid: [
      'Two open lessons at once',
      'Hard-coded copy: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
