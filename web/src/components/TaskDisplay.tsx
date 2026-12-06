import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, useApi } from "../api/useApi"

export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";
export type TaskItemStatus = "Todo" | "InProgress" | "Done";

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

const PRIORITIES: TaskPriority[] = ["Low", "Medium", "High", "Urgent"];
const PRIORITY_RANK: Record<TaskPriority, number> = {
	Low: 0,
	Medium: 1,
	High: 2,
	Urgent: 3,
};
type SortMode = "none" | "priorityDesc" | "priorityAsc";

export function TaskList() {
	const api = useApi();


	const [tasks, setTasks] = useState<TaskDto[]>([]);
	const [priority, setPriority] = useState<TaskPriority | "">(""); // "" = all
	const [sortMode, setSortMode] = useState<SortMode>("none");
	const [includeArchived, setIncludeArchived] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const loadTasks = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			// Only add the query params that are set. The server treats missing ones as "no filter".
			const params = new URLSearchParams();
			if (priority) params.set("priority", priority);
			if (includeArchived) params.set("includeArchived", "true");

			const data = await api<TaskDto[]>(`/api/tasks`);
			setTasks(data);
		} catch (err) {
			setError(err instanceof ApiError ? err.message : "Failed to load tasks.");
		} finally {
			setLoading(false);
		}
	}, [api, priority, includeArchived]);

	// Reload whenever a filter changes (and on first render).
	useEffect(() => {
		loadTasks();
	}, [loadTasks]);

	const visibleTasks = useMemo(() => {
		let result = priority ? tasks.filter((t) => t.priority === priority) : tasks;

		if (sortMode !== "none") {
			const dir = sortMode === "priorityDesc" ? -1 : 1;
			result = [...result].sort(
				(a, b) => dir * (PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
			);
		}
		return result;
	}, [tasks, priority, sortMode]);

	return (
		<div>
			<h2>Tasks</h2>

			<div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
				<label>
					Show:{" "}
					<select
						value={priority}
						onChange={(e) => setPriority(e.target.value as TaskPriority | "")}
					>
						<option value="">All</option>
						{PRIORITIES.map((p) => (
							<option key={p} value={p}>{p}</option>
						))}
					</select>
				</label>

				<label>
					Sort:{" "}
					<select
						value={sortMode}
						onChange={(e) => setSortMode(e.target.value as SortMode)}
					>
						<option value="none">Default</option>
						<option value="priorityDesc">Priority (high → low)</option>
						<option value="priorityAsc">Priority (low → high)</option>
					</select>
				</label>

				<label>
					<input
						type="checkbox"
						checked={includeArchived}
						onChange={(e) => setIncludeArchived(e.target.checked)}
					/>{" "}
					Include archived
				</label>

				<button onClick={loadTasks} disabled={loading}>Refresh</button>
			</div>

			{loading && <p>Loading…</p>}
			{error && <p style={{ color: "crimson" }}>{error}</p>}
			{!loading && !error && visibleTasks.length === 0 && <p>No tasks found.</p>}

			<ul>
				{visibleTasks.map((t) => (
					<li key={t.id}>
						<strong>{t.title}</strong> — {t.priority} · {t.status}
						{t.dueDate && <> · due {new Date(t.dueDate).toLocaleDateString()}</>}
						{t.isArchived && <em> (archived)</em>}
					</li>
				))}
			</ul>
		</div>
	);
}