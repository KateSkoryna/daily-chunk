import type { ComponentMeta } from '../../components/meta';

export const appFrameMeta = {
  name: 'AppFrame',
  category: 'organism',
  description:
    'The parts that stay while pages change: the header with Menu, logo, XP and streak, and the tab bar. Only the page between them is redrawn. It is controlled: the root layout says what shows and which tab is active.',
  spec: 'DESIGN.md §9.3',
  props: {
    header:
      'The Menu handler and the XP and streak; left out on pages with their own header, such as a lesson',
    hasTabBar: 'Whether the tab bar shows',
    activeTab: 'The tab of the current page; left out on other pages',
    onSelectTab: 'Called with the key of the pressed tab',
    children: 'The pages',
  },
  states: ['with header', 'without header', 'without tab bar'],
  relationships: {
    composedOf: [
      'ScreenHeader',
      'TopBar',
      'LogoWordmark',
      'HeaderStats',
      'TabBar',
    ],
    pairsWith: ['MainMenu', 'LeaveDialog'],
    usedIn: ['Root layout'],
  },
  tokens: {
    color: ['background', 'border'],
    other: ['tabbar'],
  },
  accessibility: [
    'The Menu button is named from i18n; the tab bar is a tablist',
    'The header takes the top safe area and the tab bar the bottom one',
  ],
  aiHints: {
    useWhen: ['Once, around the pages of the app'],
    avoidWhen: ['Inside a screen'],
    invalid: ['A screen drawing its own Menu, logo or tab bar'],
  },
} satisfies ComponentMeta;
