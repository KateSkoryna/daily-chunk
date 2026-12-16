import type { NativeLanguage } from '@daily-chunk/languages';

export type MockBossSentence = {
  lemma: string;
  prompt: Record<NativeLanguage, string>;
  answer: string;
  trap: string;
};

export const bossSentences = [
  {
    lemma: 'Bahnhof',
    prompt: {
      ru: 'Я жду на вокзале.',
      en: 'I am waiting at the station.',
    },
    answer: 'Ich warte am Bahnhof.',
    trap: 'im',
  },
  {
    lemma: 'Fahrkarte',
    prompt: {
      ru: 'У меня нет билета на поезд.',
      en: 'I do not have a ticket for the train.',
    },
    answer: 'Ich habe keine Fahrkarte für den Zug.',
    trap: 'kein',
  },
  {
    lemma: 'verspätet',
    prompt: {
      ru: 'Сегодня поезд опаздывает.',
      en: 'The train is late today.',
    },
    answer: 'Der Zug ist heute verspätet.',
    trap: 'verspäten',
  },
  {
    lemma: 'Gleis',
    prompt: {
      ru: 'Поезд отправляется с пути три.',
      en: 'The train leaves from platform three.',
    },
    answer: 'Der Zug fährt von Gleis drei ab.',
    trap: 'auf',
  },
  {
    lemma: 'Kühlschrank',
    prompt: {
      ru: 'Молоко стоит в холодильнике.',
      en: 'The milk is in the fridge.',
    },
    answer: 'Die Milch steht im Kühlschrank.',
    trap: 'am',
  },
] satisfies MockBossSentence[];
