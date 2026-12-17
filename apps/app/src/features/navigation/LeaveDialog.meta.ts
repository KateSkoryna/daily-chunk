import type { ComponentMeta } from '../../components/meta';

export const leaveDialogMeta = {
  name: 'LeaveDialog',
  category: 'organism',
  description:
    'The question that appears when someone leaves a lesson, a section with answers in it, the daily review, the boss round or the Confirm words screen: leave, or keep going. It owns no state; the layout or route says when it is open and what leaving does.',
  spec: 'DESIGN.md §9.3 (alert-dialog), plan.md step 3.1',
  props: {
    scope:
      'What is being left: lesson, a half-done section, the daily review, a boss round, or words not yet in a lesson',
    isOpen: 'Whether the dialog is shown',
    onLeave: 'Called when "Leave" is pressed',
    onClose:
      'Called whenever the dialog closes, also right after "Leave"; it only hides the dialog',
  },
  variants: {
    lesson:
      'Quit: the lesson is paused with its finished sections and XP; the answers of the section are lost',
    section:
      'Back or a step in the header: the answers of the section are lost',
    review:
      'Quit or the bottom bar in the daily review: answered cards are saved',
    words: 'The bottom bar on Confirm words: the words are saved',
    boss: 'Quit or the bottom bar in a boss round: the lives and answers of the round are lost',
  },
  states: ['closed', 'open'],
  relationships: {
    composedOf: ['AlertDialog', 'Button', 'Text'],
    usedIn: ['Lesson layout', 'Review route', 'Boss route', 'Confirm route'],
    alternatives: {
      Drawer: 'A list of places to go, not a question',
    },
  },
  tokens: {
    color: [
      'popover',
      'border',
      'background',
      'muted-foreground',
      'destructive',
    ],
    typography: ['display-btn', 'body'],
    spacing: ['3', '4', 'gutter'],
    other: ['shadow-hard'],
  },
  accessibility: [
    'An alert dialog: focus moves into it, Escape closes it as "keep going", it has a title and a description',
    'The leave button is destructive; both buttons have text labels',
  ],
  aiHints: {
    useWhen: [
      'Going back out of a lesson that is not finished',
      'Leaving a section that has answers',
      'Leaving the daily review or Confirm words',
    ],
    avoidWhen: [
      'The lesson end and a section without answers: nothing is lost',
    ],
    invalid: ['Hard-coded text'],
  },
} satisfies ComponentMeta;
