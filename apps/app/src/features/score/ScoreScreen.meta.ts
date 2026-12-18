import type { ComponentMeta } from '../../components/meta';

export const scoreScreenMeta = {
  name: 'ScoreScreen',
  category: 'organism',
  description:
    'The Score tab: the title, a rank card (the rank star, the rank number and name, a 10-segment bar of the lessons finished in this rank with the lessons to go and the next rank), the ladder of all eight ranks and three badge tiles. The rank follows the finished lessons, one rank per 10 lessons; at the top rank the bar is full. The header and the tab bar belong to AppFrame.',
  spec: 'DESIGN.md §9.3, design/screens/Score.dc.html',
  props: {
    lessonCount: 'How many lessons the person has finished',
    badges:
      'For each badge: whether it was earned, how far the person is and the goal',
  },
  states: ['first rank', 'middle rank', 'top rank', 'all badges earned'],
  relationships: {
    composedOf: [
      'Screen',
      'GlitchTitle',
      'RankStar',
      'LessonStepper',
      'RankLadder',
      'BadgeTile',
      'SectionLabel',
      'HardShadow',
    ],
    pairsWith: ['TabBar', 'HeaderStats'],
    usedIn: ['/(tabs)/score'],
  },
  tokens: {
    color: ['card', 'highlight'],
    typography: ['display-btn', 'caption'],
    spacing: ['1', '3', '3.5'],
  },
  accessibility: [
    'The rank star is one image named with the rank; the ladder is a list',
    'Every badge says in words whether it is earned and what it asks for',
  ],
  aiHints: {
    useWhen: ['The route of the Score tab, with counts from the store'],
    avoidWhen: ['Words learned per day or article accuracy: that is Stats'],
    invalid: [
      'A rank that does not match the lesson count',
      'Hard-coded copy: it comes from the i18n strings',
    ],
  },
} satisfies ComponentMeta;
