import type { ComponentMeta } from '../../components/meta';

export const accountScreenMeta = {
  name: 'AccountScreen',
  category: 'organism',
  description:
    'The account page: the title, the profile card (initial, name, email, rank and the month the profile was created) and two sections. Profile: a name field and the sex (a dropdown: female, male or diverse; it shows Not chosen until one is picked). Learning: the level (a dropdown from A1 to C2). Every change is saved at once. Until sign-in is built the name and email show placeholders, and the email is read only. Daily goal, languages and notifications are on SettingsScreen. The header and the tab bar belong to AppFrame.',
  spec: 'DESIGN.md §9.3, design/screens/Account.dc.html',
  props: {
    memberSince: 'The date the profile was created, as an ISO string',
    lessonCount: 'How many lessons are finished; sets the rank',
    name: 'The name of the person; empty until they type one',
    onNameChange: 'Called with the text of the name field on every change',
    email: 'The email from the sign-in, or null before sign-in exists',
    sex: 'Female, male or unspecified',
    onSexChange: 'Called with the picked option',
    level: 'The level of stories and sentences, A1 to C2',
    onLevelChange: 'Called with the picked level',
  },
  states: [
    'no name yet',
    'name and email set',
    'skills picked',
    'no skills picked',
    'skills menu open',
  ],
  relationships: {
    composedOf: [
      'Screen',
      'GlitchTitle',
      'AccountCard',
      'SectionLabel',
      'ListGroup',
      'SettingText',
      'SettingDropdown',
      'TextField',
      'OptionList',
    ],
    usedIn: ['Account route'],
    pairsWith: ['SettingsScreen'],
  },
  tokens: {
    color: [],
    spacing: ['4'],
  },
  accessibility: [
    'One h1 and a numbered section label',
    'Each dropdown button is named with the setting and its value',
    'The name field is a text box named Name',
    'The sex and level menus are radio groups with the saved choice checked',
  ],
  aiHints: {
    useWhen: ['The page where the person sees and edits who they are'],
    avoidWhen: ['App behaviour such as notifications: that is SettingsScreen'],
    invalid: [
      'Letting the person edit the email: it comes from the sign-in',
      'Putting the export or delete buttons here before their steps are built',
    ],
  },
} satisfies ComponentMeta;
