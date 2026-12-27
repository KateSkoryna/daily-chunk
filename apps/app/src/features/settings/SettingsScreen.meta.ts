import type { ComponentMeta } from '../../components/meta';

export const settingsScreenMeta = {
  name: 'SettingsScreen',
  category: 'organism',
  description:
    'The settings page: the title and three numbered sections. Lessons: the words per lesson (4, 6, 8 or 10) and the daily goal (tabs for 3, 5, 10 and 15 new words). Notifications: a Switch that turns all reminders on or off and, while it is on, the digest days (Daily or Working days), the digest time (a list every half hour) and the daily word check (Off, once a day, 2 or 3 times a day), each a label with a quiet dropdown on the right. Language: the language you learn (a dropdown, German only for now), the native language (RU and EN tabs, which language the translations use) and the app language (RU and EN tabs, applied at once). Notification settings are saved only; the digest rows keep their values while the switch is off. The header and the tab bar belong to AppFrame.',
  spec: 'DESIGN.md §9.2, design/screens/Settings.dc.html',
  props: {
    dailyGoal: 'New words a day: 3, 5, 10 or 15',
    onDailyGoalChange: 'Called with the picked goal',
    notificationsEnabled: 'Whether reminders are on; off hides the digest rows',
    onNotificationsEnabledChange: 'Called with the new state of the switch',
    targetLanguage: 'The language being learned',
    onTargetLanguageChange: 'Called with the picked language',
    nativeLanguage: 'The language translations are shown in',
    onNativeLanguageChange:
      'Called with the language picked in the native language tabs',
    wordsPerLesson: 'How many new words one lesson takes: 4, 6, 8 or 10',
    onWordsPerLessonChange: 'Called with the picked number',
    digestTime: 'The saved time of the daily digest, as hours and minutes',
    onDigestTimeChange: 'Called with the picked time',
    digestSchedule: 'Whether the digest comes daily or on working days only',
    onDigestScheduleChange: 'Called with the picked schedule',
    wordChecks: 'How many times a day the word check comes: 0 (off), 1, 2 or 3',
    onWordChecksChange: 'Called with the picked number',
    appLanguage: 'The language of the app, selected in the language switcher',
    onAppLanguageChange: 'Called with the language picked in the switcher',
  },
  states: [
    'notifications on',
    'notifications off',
    'word check on',
    'word check off',
    'time menu open',
    'days menu open',
  ],
  relationships: {
    composedOf: [
      'Screen',
      'GlitchTitle',
      'SectionLabel',
      'ListGroup',
      'SegmentedTabs',
      'Switch',
      'SettingText',
      'SettingDropdown',
      'OptionList',
    ],
    pairsWith: ['TabBar', 'HeaderStats'],
    usedIn: ['/settings'],
  },
  tokens: {
    color: ['foreground'],
    typography: ['ui', 'caption'],
    spacing: ['4'],
  },
  accessibility: [
    'Each dropdown button is named with the setting and its value',
    'The choices in a dropdown are one radio group with the saved choice checked',
    'The daily goal, native language and app language tabs are tab lists named like their rows',
    'The notifications switch is named Notifications and has a checked state',
  ],
  aiHints: {
    useWhen: [
      'The route of the settings page, with the profile from the store',
    ],
    avoidWhen: [
      'Who the person is (name, sex, level, skills) and data export: that is the account page',
    ],
    invalid: [
      'A setting that needs a Save button: every change saves at once',
      'Hard-coded copy: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
