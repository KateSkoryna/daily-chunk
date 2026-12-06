import type { ComponentMeta } from '../../components/meta';

export const sectionDoneScreenMeta = {
  name: 'SectionDoneScreen',
  category: 'organism',
  description:
    'Follows Continue when a lesson section is finished: the word DONE is built from blocks, the XP counts up and the star fills by one section. After the last section the same star glides to the top, the bonuses of the lesson fall in and the lesson summary follows (streak, accuracy, Chunk’s comment, the words added to review).',
  spec: 'DESIGN.md §9 SectionDoneScreen, §11.1',
  props: {
    lessonNumber: 'The number of the lesson, for the header at the lesson end',
    stepLabel: 'The number and name of the finished section',
    sectionXp: 'The XP this section gave',
    sectionsXp: 'The XP of all finished sections, this one included',
    finishedCount: 'How many sections are finished, this one included',
    sectionCount: 'How many sections the lesson has',
    lessonEnd:
      'The lesson and streak bonuses, the accuracy and the words added to review, when this section finished the lesson',
    onBack:
      'Called by the back button: the list of sections; hidden at the lesson end',
    onQuit:
      'Called by the quit button: asks before leaving the lesson; hidden at the lesson end',
    onNext: 'Called by Next section, or Back to base at the lesson end',
  },
  states: ['building', 'landed', 'leaving', 'lesson end'],
  relationships: {
    composedOf: [
      'Screen',
      'TopBar',
      'BlockWord',
      'SheriffStar',
      'BonusRow',
      'LessonSummary',
      'Button',
      'Text',
    ],
    usedIn: ['/lesson/done'],
  },
  tokens: {
    color: ['foreground', 'highlight', 'primary'],
    typography: ['label', 'display-btn', 'display-xl'],
    spacing: ['1', '2.5', '4'],
    other: [
      'duration-fall',
      'duration-fast',
      'duration-glide',
      'duration-reward',
    ],
  },
  accessibility: [
    'The primary button works at any time, except for the first moment, so a double tap on Continue does not skip the screen',
    'Reduced motion shows the finished picture; the lesson end follows by itself',
  ],
  aiHints: {
    useWhen: ['The route shown after a finished section'],
    avoidWhen: ['A section that was finished before: it gives no XP'],
    invalid: ['Waiting for a tap before the player may go on'],
  },
} satisfies ComponentMeta;
