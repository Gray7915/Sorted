import type { TaskDto, TaskStatus } from "../types";
import { TaskItem } from "./TaskItem";
import "../Tasks.css";

interface TaskListProps {
	tasks: TaskDto[];
	loading?: boolean;
	error?: string | null;
	onSelect?: (id: string) => void;
	onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
}

export function TaskList({
	tasks,
	loading = false,
	error = null,
	onSelect,
	onStatusChange,
}: TaskListProps) {
	if (error) return <p className="task-message task-message--error">{error}</p>;
	if (loading && tasks.length === 0) return <p className="task-message">Loading…</p>;
	if (!loading && tasks.length === 0) return <p className="task-message">No tasks found.</p>;

	return (
		<ul className="task-list">
			{tasks.map((t) => (
				<TaskItem key={t.id} task={t} onSelect={onSelect} onStatusChange={onStatusChange} />
			))}
		</ul>
	);
}