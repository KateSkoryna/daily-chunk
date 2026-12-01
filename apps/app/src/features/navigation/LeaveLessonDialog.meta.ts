import type { ComponentMeta } from '../../components/meta';

export const leaveLessonDialogMeta = {
  name: 'LeaveLessonDialog',
  category: 'organism',
  description:
    'The question that appears when someone leaves a lesson, or a section with answers in it: leave and lose what is not saved, or keep going. It owns no state; the lesson layout says when it is open and what leaving does.',
  spec: 'DESIGN.md §9.3 (alert-dialog), plan.md step 3.1',
  props: {
    scope:
      'lesson asks before the lesson is left, section before a half-done section is left',
    isOpen: 'Whether the dialog is shown',
    hasFailed:
      'Whether leaving failed: shows a notice, so the person can try again',
    onLeave: 'Called when "Leave" is pressed',
    onClose:
      'Called whenever the dialog closes, also right after "Leave"; it only hides the dialog',
  },
  variants: {
    lesson: 'Quit: the XP is kept, the lesson is lost',
    section:
      'Back or a step in the header: the answers of the section are lost',
  },
  states: ['closed', 'open', 'leaving failed'],
  relationships: {
    composedOf: ['AlertDialog', 'Notice', 'Button', 'Text'],
    usedIn: ['Lesson layout'],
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
    ],
    avoidWhen: [
      'The lesson end and a section without answers: nothing is lost',
    ],
    invalid: ['Hard-coded text'],
  },
} satisfies ComponentMeta;
