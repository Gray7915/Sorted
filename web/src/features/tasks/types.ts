export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";
export type TaskItemStatus = "Todo" | "InProgress" | "Done";
export type SortMode = "none" | "priorityDesc" | "priorityAsc";

export interface TaskDto {
  id: string;
  matterId: string;
  assignedUserId: string | null;
  createdByUserId: string;
  title: string;
  description: string | null;
  status: TaskItemStatus;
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

export const STATUS_LABEL: Record<TaskItemStatus, string> = {
  Todo: "To do",
  InProgress: "In progress",
  Done: "Done",
};