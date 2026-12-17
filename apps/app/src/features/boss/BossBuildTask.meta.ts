import type { ComponentMeta } from '../../components/meta';

export const bossBuildTaskMeta = {
  name: 'BossBuildTask',
  category: 'molecule',
  description:
    'Part C of the boss round: the sentence is shown in the native language and the person builds the German sentence from tiles. One tile is a trap. Tapping a tile in the pool adds it; tapping a placed tile removes it. After the answer the tiles are locked.',
  spec: 'plan.md step 4.6 (P4-3 part C), design/screens/Test.dc.html',
  props: {
    translation: 'The sentence in the native language',
    placed: 'The tiles in the answer, in order',
    pool: 'The tiles still to place, including the trap',
    isLocked: 'True after the answer: no tile can be moved',
    onAdd: 'Called with the id of a pool tile',
    onRemove: 'Called with the id of a placed tile',
  },
  states: ['empty', 'partly built', 'locked'],
  relationships: {
    composedOf: ['SectionLabel', 'SentenceBuilder', 'Text'],
    pairsWith: ['BossScreen'],
    usedIn: ['/boss'],
  },
  tokens: {
    color: ['border', 'field', 'input'],
    typography: ['label', 'reading', 'caption'],
  },
  accessibility: [
    'The answer is a group named from i18n',
    'Tiles are buttons; the hint line says how to add and remove them',
  ],
  aiHints: {
    useWhen: ['Building a German sentence from tiles with one trap'],
    avoidWhen: ['A lesson task with hints: use AnswerScreen'],
    invalid: ['No trap tile in the pool'],
  },
} satisfies ComponentMeta;
