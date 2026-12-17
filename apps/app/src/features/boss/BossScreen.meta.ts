import type { ComponentMeta } from '../../components/meta';

export const bossScreenMeta = {
  name: 'BossScreen',
  category: 'organism',
  description:
    'The frame of one boss round item: Quit button, the lives left, the title, the three-part stepper with the score of the current part and the XP of the round, the task itself (children), a line that says whether the answer was right and, once answered, the Next button. Before the answer it shows Check, which stays disabled until there is something to check; the Pick part has no Check button because tapping an option answers.',
  spec: 'plan.md step 4.6, design/screens/Test.dc.html',
  props: {
    partNumber: 'The part of the round: 1 Type it, 2 Pick 1 of 3, 3 Build',
    partDone: 'Items answered in this part',
    partTotal: 'Items in this part',
    livesTotal: 'Lives the round starts with',
    livesLeft: 'Lives left',
    xp: 'XP earned so far in this round',
    result:
      'Missing before the answer; after it, whether it was right and the right answer shown when it was wrong',
    isLastItem: 'Whether Next ends the round',
    canCheck: 'Whether Check is active',
    onCheck: 'Called by Check; leave it out for a part that answers by tapping',
    onNext: 'Called by Next',
    onQuit: 'Called by Quit',
    children: 'The task: BossTypeTask, BossPickTask or BossBuildTask',
  },
  states: ['unanswered', 'right', 'wrong', 'last item'],
  relationships: {
    composedOf: [
      'Screen',
      'TopBar',
      'Lives',
      'LessonStepper',
      'ResultLine',
      'Button',
      'GlitchTitle',
    ],
    pairsWith: ['BossTypeTask', 'BossPickTask', 'BossBuildTask'],
    usedIn: ['/boss'],
  },
  tokens: {
    color: ['success', 'highlight', 'primary'],
    typography: ['label', 'label-sm'],
  },
  accessibility: [
    'Right and wrong are told by a check or cross with a translated name and by words, not by colour alone',
    'The lives are one image with a name that says how many are left',
    'Check is disabled until there is an answer to check',
  ],
  aiHints: {
    useWhen: ['One item of the boss round'],
    avoidWhen: [
      'A task of a lesson: use the lesson screens',
      'The daily review: use ReviewTaskScreen',
    ],
    invalid: [
      'A second primary button',
      'Showing the right answer before the item is answered',
    ],
  },
} satisfies ComponentMeta;
