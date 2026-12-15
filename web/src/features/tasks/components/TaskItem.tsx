import { STATUS_LABEL } from "../types";
import type { TaskDto, TaskStatus } from "../types";
import { formatDueDate, isOverdue } from "../utils";
import "../Tasks.css";

interface TaskItemProps {
	task: TaskDto;
	onSelect?: (id: string) => void;
	onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
}

export function TaskItem({ task, onSelect, onStatusChange }: TaskItemProps) {
	const overdue = isOverdue(task);
	const clickable = Boolean(onSelect);

	return (
		<li
			className={[
				"task-item",
				clickable ? "task-item--clickable" : "",
				task.isArchived ? "task-item--archived" : "",
			].join(" ")}
			onClick={() => onSelect?.(task.id)}
			onKeyDown={(e) => {
				if (clickable && (e.key === "Enter" || e.key === " ")) {
					e.preventDefault();
					onSelect?.(task.id);
				}
			}}
			tabIndex={clickable ? 0 : undefined}
			role={clickable ? "button" : undefined}
		>
			<div className="task-item__main">
				<span className="task-item__title">
					{task.title} <span>: {task.matterName}</span>
				</span>
				{task.dueDate && (
					<span
						className={`task-item__due ${overdue ? "task-item__due--overdue" : ""}`}
					>
						{overdue ? "Overdue · " : "Due "}
						{formatDueDate(task.dueDate)}
					</span>
				)}
			</div>

			<div className="task-item__badges">
				<span className={`task-badge task-badge--priority-${task.priority.toLowerCase()}`}>
					{task.priority}
				</span>
				<select
					className={`task-badge${task.status.toLowerCase()}`}
					aria-label={`Status of ${task.title}`}
					value={task.status}
					onClick={(e) => e.stopPropagation()}
					onKeyDown={(e) => e.stopPropagation()}
					onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
				>
					{Object.entries(STATUS_LABEL).map(([value, label]) => (
						<option key={value} value={value}>{label}</option>
					))}
				</select>
				{task.isArchived && <span className="task-badge task-badge--archived">Archived</span>}
			</div>
		</li>
	);
}