import type { ComponentMeta } from '../../components/meta';

export const reviewTaskScreenMeta = {
  name: 'ReviewTaskScreen',
  category: 'organism',
  description:
    'The frame of one review card: back button, the title with the card number, the stage and lesson of the word, the task itself (children), a line that says what to do and then, once the card is answered, a feedback line with a check or a cross and what happens to the word next, and the next-card button, which stays disabled until the card is answered. The task is a word order task or a gap fill task, both passed in as children.',
  spec: 'plan.md step 4.2 (owner change 2026-12-10)',
  props: {
    cardNumber: 'The position of the card, from 1',
    cardTotal: 'How many cards the review has',
    intervalDays: 'The interval of the word’s stage, in days',
    lessonNumber: 'The lesson the word came from, when known',
    prompt: 'What to do, already translated; shown until the card is answered',
    result: 'correct or wrong once answered; missing before',
    nextReviewDays:
      'Days until the next review; missing when the word is learned',
    isLastCard: 'Whether the button finishes the review',
    onNext: 'Called by the next-card button',
    onQuit: 'Called by the Quit button',
    children: 'The task: ReviewWordOrderTask or ReviewGapFillTask',
  },
  states: ['unanswered', 'correct', 'wrong', 'last card'],
  relationships: {
    composedOf: ['Screen', 'TopBar', 'ResultLine', 'Button', 'Text'],
    pairsWith: ['ReviewWordOrderTask', 'ReviewGapFillTask'],
    usedIn: ['/review/session'],
  },
  tokens: {
    color: ['ring', 'success', 'highlight', 'muted-foreground'],
    typography: ['label', 'caption'],
  },
  accessibility: [
    'Right and wrong are told by a check or cross with a translated name and by the words of the feedback line, not by colour alone',
    'The feedback line is a status, so a screen reader announces it',
    'The next-card button is disabled until the card is answered',
  ],
  aiHints: {
    useWhen: ['One card of the daily review'],
    avoidWhen: ['A task of a lesson: use the lesson screens'],
    invalid: [
      'A second primary button',
      'Showing the answer before the card is answered',
    ],
  },
} satisfies ComponentMeta;
