import type { TaskResult } from './lesson';

export type FlashcardSession = {
  wordIds: string[];
  index: number;
  seen: boolean[];
};

function showFlashcard(
  session: FlashcardSession,
  index: number,
): FlashcardSession {
  return {
    ...session,
    index,
    seen: session.seen.map((isSeen, position) => isSeen || position === index),
  };
}

export function createFlashcardSession(wordIds: string[]): FlashcardSession {
  return {
    wordIds: [...wordIds],
    index: 0,
    seen: wordIds.map((_wordId, index) => index === 0),
  };
}

export function isFirstFlashcard(session: FlashcardSession): boolean {
  return session.index === 0;
}

export function isLastFlashcard(session: FlashcardSession): boolean {
  return session.index >= session.wordIds.length - 1;
}

export function nextFlashcard(session: FlashcardSession): FlashcardSession {
  if (isLastFlashcard(session)) return session;
  return showFlashcard(session, session.index + 1);
}

export function previousFlashcard(session: FlashcardSession): FlashcardSession {
  if (isFirstFlashcard(session)) return session;
  return showFlashcard(session, session.index - 1);
}

export function goToFlashcard(
  session: FlashcardSession,
  index: number,
): FlashcardSession {
  if (index < 0 || index >= session.wordIds.length) return session;
  return showFlashcard(session, index);
}

export function areAllFlashcardsSeen(session: FlashcardSession): boolean {
  return session.seen.every(Boolean);
}

export function flashcardResult(session: FlashcardSession): TaskResult {
  return { correct: session.wordIds.length, total: session.wordIds.length };
}
