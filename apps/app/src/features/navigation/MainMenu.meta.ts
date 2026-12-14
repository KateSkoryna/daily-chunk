import type { ComponentMeta } from '../../components/meta';

export const mainMenuMeta = {
  name: 'MainMenu',
  category: 'organism',
  description:
    'Holds the side menu for the whole app, so the Menu button works on every page. Screens open it with useMenu; it reports the chosen page and the root layout decides how to go there.',
  spec: 'DESIGN.md §9.3',
  props: {
    children: 'The app',
    onSelect: 'Called with the address of the chosen page',
    extraActions: 'More rows under the pages, such as development tools',
  },
  states: ['closed', 'open'],
  relationships: {
    composedOf: ['Drawer'],
    pairsWith: ['TopBar', 'TabBarFrame'],
    usedIn: ['Root layout'],
  },
  tokens: { color: [] },
  accessibility: ['The menu is the Drawer: a named navigation with links'],
  aiHints: {
    useWhen: ['Once, around the whole app'],
    avoidWhen: ['Inside a screen: call useMenu there instead'],
    invalid: ['A second one inside the first'],
  },
} satisfies ComponentMeta;
