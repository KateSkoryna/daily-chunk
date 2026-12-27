import type { ComponentMeta } from '../meta';

export const textFieldMeta = {
  name: 'TextField',
  category: 'atom',
  description:
    'A single-line text input: a dark field with a strong border that turns cyan when it has focus. It is controlled and has no visible label of its own; the row that holds it shows the label.',
  spec: 'DESIGN.md §9.2 (input)',
  props: {
    value: 'The text',
    onChangeText: 'Called with the new text on every change',
    placeholder: 'Hint shown while empty, already translated',
    accessibilityLabel:
      'Names the field for a screen reader, already translated',
    maxLength: 'The most characters the field takes',
    autoComplete: 'The browser or system autofill hint, such as name',
    className: 'Extra classes; layout only',
  },
  states: ['empty', 'filled'],
  relationships: {
    pairsWith: ['SettingText', 'ListGroup'],
    usedIn: ['AccountScreen'],
    alternatives: {
      Textarea: 'Several lines of text, such as the words of the day',
      SettingDropdown: 'A choice from a list',
    },
  },
  tokens: {
    color: ['input', 'card', 'foreground', 'muted-foreground', 'ring'],
    typography: ['body'],
    spacing: ['3'],
    other: ['touch'],
  },
  accessibility: [
    'Named for a screen reader through accessibilityLabel',
    'At least 3rem tall; the focus border is cyan and not colour alone because the cursor shows the focus too',
  ],
  aiHints: {
    useWhen: ['One short piece of text, such as a name'],
    avoidWhen: ['Several lines: use Textarea'],
    invalid: ['A field without an accessible name', 'Hard-coded placeholder'],
  },
} satisfies ComponentMeta;
