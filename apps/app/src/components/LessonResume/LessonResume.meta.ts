import type { ComponentMeta } from '../meta';

export const lessonResumeMeta = {
  name: 'LessonResume',
  category: 'molecule',
  description:
    'The unfinished lesson on Home: a bordered box with the progress of its sections (the lesson and done/total on the left, the percent on the right) and a row of cyan links under it. Continue lesson opens that lesson; when more lessons are unfinished, a second link on the right leads to the Lessons tab. Home shows it only while a lesson is unfinished.',
  spec: 'DESIGN.md §9.3, design/screens HomeUnfinishedLesson',
  props: {
    label:
      'The lesson and its finished sections, already translated (Lesson 1 · 3/7)',
    percentLabel: 'The finished part as a percent, already formatted',
    doneSections: 'How many sections are finished, for the segments',
    continueLabel:
      'The text of the link that opens the lesson: Start lesson while no section is done, Continue lesson after that',
    onContinue: 'Called when that link is pressed',
    moreLabel: 'Optional. The text of the link to the other unfinished lessons',
    onOpenLessons: 'Optional. Called when that link is pressed',
  },
  states: ['one unfinished lesson', 'more unfinished lessons'],
  relationships: {
    composedOf: ['LessonStepper', 'PressableFocus', 'Text'],
    pairsWith: ['TutorQuote'],
    usedIn: ['Home'],
  },
  tokens: {
    color: ['input', 'card', 'ring'],
    typography: ['ui', 'label-sm'],
    spacing: ['2', '2.5', '3'],
    other: ['touch'],
  },
  accessibility: [
    'Continue lesson is a button and the other link a link, both with their visible text as the name',
    'Both are at least 3rem tall',
  ],
  aiHints: {
    useWhen: ['Home has an unfinished lesson to go back to'],
    avoidWhen: [
      'There is no unfinished lesson: show nothing',
      'Listing every lesson: that is the Lessons tab',
    ],
    invalid: [
      'A yellow button here: Check my words is the one primary action on Home',
      'Hard-coded labels',
    ],
  },
} satisfies ComponentMeta;
