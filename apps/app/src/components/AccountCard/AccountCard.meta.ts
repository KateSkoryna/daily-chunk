import type { ComponentMeta } from '../meta';

export const accountCardMeta = {
  name: 'AccountCard',
  category: 'molecule',
  description:
    'The card at the top of the account page: a square avatar with the initial and a hard shadow, the name, one line of detail (the email) and a status line in yellow (rank and the month they started). It only shows text; it is not pressable.',
  spec: 'DESIGN.md §9.3, design/screens/Account.dc.html',
  props: {
    initial: 'One letter for the avatar, already translated',
    name: 'The name of the person, or the placeholder while there is none, already translated',
    detail:
      'A line under the name: the email, or a placeholder before sign-in, already translated',
    status: 'The yellow line: rank and the month of the first lesson',
  },
  states: ['default'],
  relationships: {
    composedOf: ['HardShadow', 'Text'],
    pairsWith: ['ListGroup', 'SectionLabel'],
    usedIn: ['AccountScreen'],
    alternatives: {
      ListGroup: 'Rows with values, not a person',
    },
  },
  tokens: {
    color: [
      'border',
      'card',
      'success',
      'success-foreground',
      'foreground',
      'muted-foreground',
      'primary',
    ],
    typography: ['display-num', 'label', 'body-sm', 'label-sm'],
    spacing: ['4', '1', '16'],
  },
  accessibility: [
    'The avatar is decorative and hidden from screen readers; the name, detail and status are read as plain text',
    'The status line is not colour alone: it has its own words',
  ],
  aiHints: {
    useWhen: ['Showing who is using the app at the top of the account page'],
    avoidWhen: ['A list of settings: use ListGroup'],
    invalid: ['An initial of more than one letter', 'Hard-coded text'],
  },
} satisfies ComponentMeta;
