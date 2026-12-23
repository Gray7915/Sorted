import { useMemo, useState } from "react";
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
import { ContextSidebar } from "../../components/ContextSidebar";
import { InternalSiteSelector, SelectorLink } from "../../components/InternalSiteSelector";
import { taskLinks } from "../../routes";

export function TasksPage() {
	const SHOW_TASK_SELECTOR: boolean = false;

	const [priority, setPriority] = useState<TaskPriority | "">("");
	const [includeArchived, setIncludeArchived] = useState(false);
	const [sortMode, setSortMode] = useState<SortMode>("none");
	const [matterId, setMatterId] = useState("");

	// Priority and archived filtering happen server-side; sorting is client-side.
	const { tasks, loading, error, reload } = useTasks({ includeArchived });
	const visibleTasks = useMemo(() => {
		let filtered = tasks;
		// Filter by priority
		if (priority) {
			filtered = filtered.filter((t) => t.priority === priority);
		}
		// Filter by matter
		if (matterId) {
			filtered = filtered.filter((t) => t.matterId === matterId);
		}
		// Sort
		return sortByPriority(filtered, sortMode);
	}, [tasks, priority, matterId, sortMode]);

	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [showCreateDialog, setShowCreateDialog] = useState(false);
	const api = useApi();
	const [statusError, setStatusError] = useState<string | null>(null);

	return (
		<div className="tasks-page">
			<div className="tasks-page__top">
				{statusError && (
					<p className="task-message task-message--error">
						{statusError}
					</p>
				)}
			</div>

			<div className="tasks-page__header">
				<h1 className="title tasks-page__title">Tasks</h1>
				{SHOW_TASK_SELECTOR && (
					<InternalSiteSelector>
						{taskLinks.map(({ path, label, end }) => (
							<SelectorLink key={path} to={path} end={end}>
								{label}
							</SelectorLink>
						))}
					</InternalSiteSelector>
				)}
			</div>

			<div className="tasks-page__body">
				<ContextSidebar title="">
					<button type="button" className="task-btn task-btn--primary" onClick={() => setShowCreateDialog(true)}>
						Create Task
					</button>

					<TaskFilters
						priority={priority}
						sortMode={sortMode}
						includeArchived={includeArchived}
						matterId={matterId}
						onPriorityChange={setPriority}
						onSortModeChange={setSortMode}
						onMatterChange={setMatterId}
						onIncludeArchivedChange={setIncludeArchived}
						onRefresh={reload}
					/>
				</ContextSidebar>


				<div className="tasks-page__scroll">
					<TaskList
						tasks={visibleTasks}
						loading={loading}
						error={error}
						onSelect={setSelectedId}
						onStatusChange={changeStatus}
					/>
				</div>
			</div>

			{
				selectedId && (
					<EditTaskDialog
						key={selectedId}
						taskId={selectedId}
						onClose={() => setSelectedId(null)}
						onSaved={reload}
					/>
				)
			}

			{
				showCreateDialog && (<CreateTaskDialog onClose={() => setShowCreateDialog(false)} onSaved={() => { setShowCreateDialog(false); reload(); }} />)
			}
		</div >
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