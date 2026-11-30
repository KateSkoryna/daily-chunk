import type { GapKind } from '@daily-chunk/core';
import type { AppLanguage } from '@daily-chunk/i18n';

export type MockGapFill = {
  lemma: string;
  kind: GapKind;
  before: string;
  after: string;
  answer: string;
  options: string[];
  hints: Record<AppLanguage, string>;
};

export const ticketGapFill = {
  lemma: 'Fahrkarte',
  kind: 'word',
  before: 'Sie sucht ihre',
  after: 'in der Tasche.',
  answer: 'Fahrkarte',
  options: ['Fahrkarte', 'Fahrkarten', 'Bahnhof', 'Gleis'],
  hints: {
    ru: 'Она ищет свой билет в сумке.',
    en: 'She is looking for her ticket in the bag.',
  },
} satisfies MockGapFill;

export const articleGapFill = {
  lemma: 'Gleis',
  kind: 'article',
  before: 'Der Zug fährt',
  after: 'Gleis drei.',
  answer: 'vom',
  options: ['vom', 'von der', 'von den'],
  hints: {
    ru: 'von + dem = vom. «Gleis» среднего рода → dem.',
    en: 'von + dem = vom. "Gleis" is das → dem.',
  },
} satisfies MockGapFill;

export const stationArticleGapFill = {
  lemma: 'Bahnhof',
  kind: 'article',
  before: 'Ich warte',
  after: 'Bahnhof.',
  answer: 'am',
  options: ['am', 'an der', 'an den'],
  hints: {
    ru: 'an + dem = am. «Bahnhof» мужского рода → dem.',
    en: 'an + dem = am. "Bahnhof" is der → dem.',
  },
} satisfies MockGapFill;

export const ticketArticleGapFill = {
  lemma: 'Fahrkarte',
  kind: 'article',
  before: 'Ich habe',
  after: 'Fahrkarte vergessen.',
  answer: 'meine',
  options: ['meine', 'meinen', 'mein'],
  hints: {
    ru: '«Fahrkarte» женского рода → meine.',
    en: '"Fahrkarte" is die → meine.',
  },
} satisfies MockGapFill;

export const stationGapFill = {
  lemma: 'Bahnhof',
  kind: 'word',
  before: 'Wir treffen uns am',
  after: 'um acht.',
  answer: 'Bahnhof',
  options: ['Bahnhof', 'Bahnhöfe', 'Gleis', 'Fahrkarte'],
  hints: {
    ru: 'Мы встречаемся в восемь на вокзале.',
    en: 'We are meeting at the station at eight.',
  },
} satisfies MockGapFill;

export const platformGapFill = {
  lemma: 'Gleis',
  kind: 'word',
  before: 'Der Zug nach Berlin fährt von',
  after: 'drei ab.',
  answer: 'Gleis',
  options: ['Gleis', 'Gleise', 'Bahnhof', 'Fahrkarte'],
  hints: {
    ru: 'Поезд в Берлин отправляется с третьего пути.',
    en: 'The train to Berlin leaves from platform three.',
  },
} satisfies MockGapFill;

export const gapFills: MockGapFill[] = [
  stationArticleGapFill,
  ticketArticleGapFill,
  articleGapFill,
  stationGapFill,
  ticketGapFill,
  platformGapFill,
];
