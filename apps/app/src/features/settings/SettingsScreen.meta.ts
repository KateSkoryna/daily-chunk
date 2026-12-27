import type { ComponentMeta } from '../../components/meta';

export const settingsScreenMeta = {
  name: 'SettingsScreen',
  category: 'organism',
  description:
    'The settings page: the title; a lessons section with one row, the words per lesson (4, 6, 8 or 10), and a notifications section with three rows, each a label on the left and a quiet dropdown on the right: the digest days (Daily or Working days), the digest time (a list every half hour) and the daily word check (Off, once a day, 2 or 3 times a day); and a language section with an RU and EN switcher that changes the app language at once. Notification settings are saved only. The header and the tab bar belong to AppFrame.',
  spec: 'DESIGN.md §9.2, design/screens/Settings.dc.html',
  props: {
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
      'Text',
      'DropdownButton',
      'Popover',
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
    'The language switcher is a tab list named like its row',
  ],
  aiHints: {
    useWhen: [
      'The route of the settings page, with the profile from the store',
    ],
    avoidWhen: ['Learning choices and data export: that is the account page'],
    invalid: [
      'A setting that needs a Save button: every change saves at once',
      'Hard-coded copy: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
