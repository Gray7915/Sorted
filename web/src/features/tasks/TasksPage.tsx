import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { TaskFilters } from "./components/TaskFilters";
import { TaskList } from "./components/TaskList";
import { useTasks } from "./hooks/useTasks";
import type { SortMode, TaskPriority } from "./types";
import { sortByPriority } from "./utils";
import { EditTaskDialog } from "./EditTaskDialog";
import { CreateTaskDialog } from "./CreateTaskDialog";
import { useApi } from "../../api/useApi";
import type { TaskStatus } from "./types";
import "./Tasks.css";

export function TasksPage() {
	const navigate = useNavigate();

	const [priority, setPriority] = useState<TaskPriority | "">("");
	const [includeArchived, setIncludeArchived] = useState(false);
	const [sortMode, setSortMode] = useState<SortMode>("none");
	const [matterId, setMatterId] = useState("");

	// Priority and archived filtering happen server-side; sorting is client-side.
	const { tasks, loading, error, reload } = useTasks({ priority, includeArchived });
	const visibleTasks = useMemo(() => {
		const inMatter = matterId ? tasks.filter((t) => t.matterId === matterId) : tasks;
		return sortByPriority(inMatter, sortMode);
	}, [tasks, matterId, sortMode]);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [showCreateDialog, setShowCreateDialog] = useState(false);
	const api = useApi();
	const [statusError, setStatusError] = useState<string | null>(null);

	return (
		<div className="tasks-page">
			<div className="tasks-page__header">
				<h2 className="title">Tasks</h2>
				<button
					type="button"
					className="task-btn task-btn--primary"
					onClick={() => setShowCreateDialog(true)}
				>
					Create Task
				</button>
			</div>

			<TaskFilters
				priority={priority}
				sortMode={sortMode}
				includeArchived={includeArchived}
				loading={loading}
				onPriorityChange={setPriority}
				onSortModeChange={setSortMode}
				matterId={matterId}
				onMatterChange={setMatterId}
				onIncludeArchivedChange={setIncludeArchived}
				onRefresh={reload}
			/>
			{statusError && <p className="task-message task-message--error">{statusError}</p>}
			<TaskList
				tasks={visibleTasks}
				loading={loading}
				error={error}
				onSelect={setSelectedId}
				onStatusChange={changeStatus}
			/>

			{selectedId && (
				<EditTaskDialog
					key={selectedId}
					taskId={selectedId}
					onClose={() => setSelectedId(null)}
					onSaved={reload}
				/>
			)}

			{showCreateDialog && (
				<CreateTaskDialog
					onClose={() => setShowCreateDialog(false)}
					onSaved={() => {
						setShowCreateDialog(false);
						reload();
					}}
				/>
			)}
		</div>
	);

	async function changeStatus(id: string, status: TaskStatus) {
		setStatusError(null);
		try {
			await api(`/api/tasks/${id}/status`, { method: "PUT", json: { status } });
			reload();
		} catch {
			setStatusError("Couldn't update the status. Try again.");
		}
	}
}