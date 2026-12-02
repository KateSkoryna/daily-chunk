import type { ComponentMeta } from '../meta';

export const lessonWordsMeta = {
  name: 'LessonWords',
  category: 'molecule',
  description:
    'The words of a lesson behind a book button. The button is a bordered square; pressed, it turns cyan and a popover lists the words, one per line, nouns with their article in the gender colour. The popover spans the whole row and opens below the row (an unfinished lesson) or above it (a finished one), over what is there, without moving the layout. Other content of the row, such as a label or a button, goes in as children beside the book. It is controlled: the screen owns whether it is open.',
  spec: 'DESIGN.md §9.3, design/screens LessonsUnfinishedWords and LessonsFinishedWords',
  props: {
    buttonLabel: 'The accessible name of the book button, already translated',
    title:
      'The first line of the popover and its accessible name, already translated (lesson and word count)',
    words: 'The words of the lesson, in lesson order',
    targetLanguage: 'The language being learned; its pack writes the articles',
    placement: 'below (unfinished lesson) or above (finished lesson)',
    isOpen: 'Whether the popover is open',
    onToggle: 'Called when the book button is pressed',
    children: 'Optional content beside the book: a label or a button',
  },
  variants: {
    below: 'The popover opens under the row',
    above: 'The popover opens over the row',
  },
  states: ['closed', 'open', 'focused'],
  relationships: {
    composedOf: ['PressableFocus', 'Icon', 'Noun', 'Text'],
    usedIn: ['LessonCard on the Lessons tab'],
  },
  tokens: {
    color: ['input', 'ring', 'popover', 'foreground', 'muted-foreground'],
    typography: ['caption', 'option'],
    spacing: ['2', '3'],
    other: ['touch'],
  },
  accessibility: [
    'The book is a button named from i18n; aria-expanded says whether the words are shown',
    'The popover is a group named by its title',
    'Articles are written words, never colour alone',
  ],
  aiHints: {
    useWhen: ['Showing the words of a lesson without taking space in its card'],
    avoidWhen: [
      'The meaning of one word in a text: use the WordPopover',
      'A tip about a word: use the TipButton and TipCard',
    ],
    invalid: [
      'Keeping the open state inside the component: it is controlled',
      'Writing articles into the word list: they come from the language pack',
    ],
  },
} satisfies ComponentMeta;
