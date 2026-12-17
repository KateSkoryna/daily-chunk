import type { ComponentMeta } from '../meta';

export const bossRoundProgressMeta = {
  name: 'BossRoundProgress',
  category: 'molecule',
  description:
    'The progress toward the Boss round: the progress LessonStepper with the line "Boss round in N lessons" and the count. When all lessons are finished the line says the round is ready and a cyan bordered link, Start the round, appears under it on the right when the screen passes `onStart` (Home does; the Boss page leaves it out, because its rounds have their own Start buttons), with a `RingingBell`. Used on Home and on the Boss page.',
  spec: 'DESIGN.md §9.3, plan.md step 4.7 (owner request, 2026-12-17)',
  props: {
    lessonsDone:
      'Lessons finished since the last passed round, up to the total',
    lessonsTotal: 'Lessons needed to open a round',
    onOpen:
      'Optional. Makes the whole bar a button that opens the Boss page; leave it out on the Boss page itself',
    onStart:
      'Optional. Called by the Start the round link, which is shown only at the total and only when this is given',
  },
  states: ['locked', 'ready'],
  relationships: {
    composedOf: ['LessonStepper', 'PressableFocus', 'Icon', 'Text'],
    pairsWith: ['HomeScreen'],
    usedIn: ['HomeScreen', 'BossListScreen'],
  },
  tokens: {
    color: ['ring'],
    typography: ['caption'],
    spacing: ['2', '3'],
    other: ['touch'],
  },
  accessibility: [
    'With onOpen the bar is one button named by its line',
    'Start the round is a real link with a touch area of at least 3rem; the bell is decoration',
    'Reduced motion keeps the bell still',
  ],
  aiHints: {
    useWhen: ['A page needs to show how close the Boss round is'],
    avoidWhen: ['Playing a round or listing past ones'],
    invalid: ['Showing the Start link before the lessons are finished'],
  },
} satisfies ComponentMeta;
