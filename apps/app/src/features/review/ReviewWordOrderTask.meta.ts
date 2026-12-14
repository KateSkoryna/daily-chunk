import type { ComponentMeta } from '../../components/meta';

export const reviewWordOrderTaskMeta = {
  name: 'ReviewWordOrderTask',
  category: 'organism',
  description:
    'A review task for one word: the translation of its example sentence, and the German words as tiles to put in order. Tapping the next right tile places it; a wrong tile is marked with a cross and a short notice. The placed and left tiles and the wrong tile belong to the route.',
  spec: 'plan.md step 4.2 (owner change 2026-12-10), AnswerScreen',
  props: {
    translation: 'The sentence in the native language, shown as the question',
    placed: 'The tiles put in order so far',
    pool: 'The tiles still to place',
    wrongTileId: 'The tile that was tapped wrongly, marked until the next tap',
    onTilePress: 'Called with the id of the tapped tile',
  },
  states: ['start', 'part built', 'wrong tile', 'built'],
  relationships: {
    composedOf: ['SentenceBuilder', 'Notice', 'Text'],
    pairsWith: ['ReviewTaskScreen'],
    usedIn: ['/review/session'],
  },
  tokens: {
    color: ['border', 'card'],
    typography: ['reading'],
    spacing: ['3.5'],
  },
  accessibility: [
    'A wrong tile has a cross and a translated name, not only a colour',
    'The notice is a status, so a screen reader announces it',
  ],
  aiHints: {
    useWhen: ['Asking for the order of the words of one sentence'],
    avoidWhen: ['Several sentences in a row: use the Answer lesson screen'],
    invalid: ['Hard-coded copy: it comes from i18n'],
  },
} satisfies ComponentMeta;
