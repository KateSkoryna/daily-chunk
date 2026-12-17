import type { ComponentMeta } from '../../components/meta';

export const bossListScreenMeta = {
  name: 'BossListScreen',
  category: 'organism',
  description:
    'The Boss round page. First the progress bar (`BossRoundProgress`, without its Start link) for the finished lessons that do not fill a group of five yet. Then under the label Not finished one `BossRoundPending` row (lock, "Boss round 3", "Lessons 11–15", a Start button with a still bell) for every full group of five finished lessons that is not passed yet, newest first. Then under the label Finished every played round, passed or failed, newest first, as flat rows (`BossRoundRow`, nothing opens) with the lessons it was made of, the XP, the `Lives` squares and a Retake button (a retake gives XP and changes no counts). Rounds exist only for lessons that exist and are finished.',
  spec: 'ReviewListScreen, plan.md step 4.6 (owner request, 2026-12-16)',
  props: {
    rounds: 'Every saved round; the screen sorts them',
    lessons:
      'All lessons, to show which ones the next round and each past round is made of',
    onStart:
      'Called by the Start the round link, shown when all lessons are finished',
    onRepeat: 'Called with the id of a past round by its Retake button',
  },
  states: ['not ready', 'ready', 'no rounds yet', 'with rounds'],
  relationships: {
    composedOf: [
      'Screen',
      'GlitchTitle',
      'SectionLabel',
      'BossRoundRow',
      'BossRoundPending',
      'BossRoundProgress',
      'Text',
    ],
    pairsWith: ['ReviewListScreen', 'BossScreen'],
    usedIn: ['/boss'],
  },
  tokens: {
    color: ['muted-foreground'],
    typography: ['body'],
    spacing: ['2', '3'],
  },
  accessibility: [
    'A passed round has a check and a failed one a cross, and the line says the result in words',
    'Every row has its own real Retake button',
  ],
  aiHints: {
    useWhen: ['The page of the boss round: the next round and the past ones'],
    avoidWhen: ['Playing a round: use BossScreen'],
    invalid: [
      'Starting the next round before it is ready; only past rounds can be repeated at any time',
    ],
  },
} satisfies ComponentMeta;
