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
