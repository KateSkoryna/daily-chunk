import {
  currentLesson,
  lessonTaskTypes,
  type Lesson,
  type TaskResult,
} from '@daily-chunk/core';

import type { AppState } from './app-store';

type LessonFinisher = {
  lessons: Lesson[];
  finishSection: AppState['finishSection'];
  leaveSectionReward: AppState['leaveSectionReward'];
};

const allRight: TaskResult = { correct: 1, total: 1 };

export async function finishOpenLesson(getState: () => LessonFinisher) {
  const openLesson = currentLesson(getState().lessons);
  if (!openLesson) return false;
  const unfinishedTasks = lessonTaskTypes.filter(
    (task) => !openLesson.taskResults[task],
  );
  for (const task of unfinishedTasks) {
    await getState().finishSection(task, allRight);
  }
  getState().leaveSectionReward();
  return true;
}
