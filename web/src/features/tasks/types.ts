export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";
export type SortMode = "none" | "priorityDesc" | "priorityAsc";

export interface TaskDto {
  id: string;
  matterId: string;
  assignedUserId: string | null;
  createdByUserId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  completedAt: string | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface TaskFilterState {
  priority: TaskPriority | ""; // "" = all
  includeArchived: boolean;
}

export const PRIORITIES: TaskPriority[] = ["Low", "Medium", "High", "Urgent"];

export const PRIORITY_RANK: Record<TaskPriority, number> = {
  Low: 0,
  Medium: 1,
  High: 2,
  Urgent: 3,
};

export type TaskStatus = "NotStarted" | "InProgress" | "Stalled" | "Done";
export const STATUS_LABEL: Record<TaskStatus, string> = {
  NotStarted: "Not started",
  InProgress: "In progress",
  Stalled: "Stalled",
  Done: "Done",
};
