import { PRIORITY_RANK } from "./types";
import type { SortMode, TaskDto } from "./types";

/** Returns a new sorted array. "none" keeps the server's order. */
export function sortByPriority(tasks: TaskDto[], mode: SortMode): TaskDto[] {
  if (mode === "none") return tasks;
  const dir = mode === "priorityDesc" ? -1 : 1;
  return [...tasks].sort(
    (a, b) => dir * (PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
  );
}

export function formatDueDate(dueDate: string): string {
  return new Date(dueDate).toLocaleDateString();
}

/** A task is overdue if it has a past due date and isn't done. */
export function isOverdue(task: TaskDto): boolean {
  if (!task.dueDate || task.status === "Done") return false;
  return new Date(task.dueDate).getTime() < Date.now();
}