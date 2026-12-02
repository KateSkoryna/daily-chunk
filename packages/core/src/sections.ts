import { lessonTaskTypes, type Lesson, type LessonTaskType } from './lesson';

type SectionResults = Pick<Lesson, 'taskResults'>;

export function finishedSections({
  taskResults,
}: SectionResults): LessonTaskType[] {
  return lessonTaskTypes.filter((task) => taskResults[task]);
}

export function areAllSectionsFinished(lesson: SectionResults): boolean {
  return finishedSections(lesson).length === lessonTaskTypes.length;
}

export function nextOpenSection(
  { taskResults }: SectionResults,
  task: LessonTaskType,
): LessonTaskType | undefined {
  const position = lessonTaskTypes.indexOf(task);
  return [
    ...lessonTaskTypes.slice(position + 1),
    ...lessonTaskTypes.slice(0, position),
  ].find((candidate) => !taskResults[candidate]);
}

export type LessonProgress = { done: number; total: number; percent: number };

export function lessonProgress(lesson: SectionResults): LessonProgress {
  const done = finishedSections(lesson).length;
  const total = lessonTaskTypes.length;
  return { done, total, percent: Math.round((done / total) * 100) };
}

export function lessonAccuracy({
  taskResults,
}: SectionResults): number | undefined {
  const results = Object.values(taskResults);
  const total = results.reduce((sum, result) => sum + result.total, 0);
  if (total === 0) return undefined;
  const correct = results.reduce((sum, result) => sum + result.correct, 0);
  return Math.round((correct / total) * 100);
}
