import type { BossRound } from './boss';
import type { Lesson } from './lesson';
import type { Profile } from './profile';
import type { ReviewLog } from './review-log';
import type { Word } from './word';

export type ProfileStorage = {
  get: () => Promise<Profile | undefined>;
  save: (profile: Profile) => Promise<void>;
};

export type WordStorage = {
  list: () => Promise<Word[]>;
  saveMany: (words: Word[]) => Promise<void>;
  remove: (wordId: string) => Promise<void>;
};

export type LessonStorage = {
  list: () => Promise<Lesson[]>;
  save: (lesson: Lesson) => Promise<void>;
  remove: (lessonId: string) => Promise<void>;
};

export type ReviewLogStorage = {
  list: () => Promise<ReviewLog[]>;
  saveMany: (logs: ReviewLog[]) => Promise<void>;
};

export type BossRoundStorage = {
  list: () => Promise<BossRound[]>;
  save: (round: BossRound) => Promise<void>;
};

export type Storage = {
  profile: ProfileStorage;
  words: WordStorage;
  lessons: LessonStorage;
  reviewLogs: ReviewLogStorage;
  bossRounds: BossRoundStorage;
};
