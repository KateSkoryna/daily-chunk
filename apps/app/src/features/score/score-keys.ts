export const rankNameKeys = [
  'score.ranks.1',
  'score.ranks.2',
  'score.ranks.3',
  'score.ranks.4',
  'score.ranks.5',
  'score.ranks.6',
  'score.ranks.7',
  'score.ranks.8',
] as const;

export const badgeKeys = {
  streak: {
    name: 'score.badges.streak',
    rule: 'score.badgeRules.streak',
    progress: 'score.badgeProgress.streak',
  },
  articleAce: {
    name: 'score.badges.articleAce',
    rule: 'score.badgeRules.articleAce',
    progress: 'score.badgeProgress.articleAce',
  },
  bossDown: {
    name: 'score.badges.bossDown',
    rule: 'score.badgeRules.bossDown',
    progress: 'score.badgeProgress.bossDown',
  },
} as const;
