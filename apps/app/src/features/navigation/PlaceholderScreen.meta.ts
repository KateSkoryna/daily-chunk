import type { ComponentMeta } from '../../components/meta';

export const placeholderScreenMeta = {
  name: 'PlaceholderScreen',
  category: 'organism',
  description:
    'A stand-in for a screen that is built in a later step: the screen title and one line saying it comes later. It lets every route of the navigation exist and be tested before its real screen does. Each real screen replaces it.',
  spec: 'plan.md step 3.1',
  props: {
    title: 'The screen name, already translated',
  },
  states: ['default'],
  relationships: {
    composedOf: ['Screen', 'GlitchTitle', 'Text'],
    usedIn: ['Routes whose screen is not built yet'],
  },
  tokens: {
    color: ['muted-foreground'],
    typography: ['display-l', 'body'],
    spacing: ['4', 'section'],
  },
  accessibility: ['The title is a heading'],
  aiHints: {
    useWhen: ['A route must exist before its screen is built'],
    avoidWhen: ['The real screen exists'],
    invalid: ['Hard-coded text'],
  },
} satisfies ComponentMeta;
