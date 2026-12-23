import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, useApi } from "../../api/useApi";
import { useMe } from "../../auth/FirmGate";
import { AssigneePicker } from "./components/AssigneePicker";
import { PRIORITIES, STATUS_LABEL } from "./types";
import type { TaskDto, TaskPriority } from "./types";
import "./Tasks.css";
import "./CreateTaskPage.css";
import "./EditTaskDialog.css";

interface EditTaskDialogProps {
	taskId: string;
	onClose: () => void;
	onSaved: () => void;
}

export function EditTaskDialog({ taskId, onClose, onSaved }: EditTaskDialogProps) {
	const api = useApi();
	const dialogRef = useRef<HTMLDialogElement>(null);
	const pressedBackdrop = useRef(false);
	const isAdmin = useMe().role === "Admin";

	const [task, setTask] = useState<TaskDto | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;

		(async () => {
			try {
				const data = await api<TaskDto>(`/api/tasks/${taskId}`);
				if (!cancelled) setTask(data);
			} catch (err) {
				if (!cancelled) {
					setError(err instanceof ApiError ? err.message : "Failed to load task.");
				}
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [api, taskId]);

	// showModal() puts the dialog over the page and keeps keyboard focus inside it
	useEffect(() => {
		const dialog = dialogRef.current;
		dialog?.showModal();
		return () => dialog?.close();
	}, []);

	function update(changes: Partial<TaskDto>) {
		setTask((current) => (current ? { ...current, ...changes } : current));
	}

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		if (!task) return;
		if (!task.title.trim()) return setError("Title is required.");

		setSubmitting(true);
		setError(null);

		try {
			await api<TaskDto>(`/api/tasks/${task.id}`, {
				method: "PUT",
				json: {
					title: task.title.trim(),
					description: task.description?.trim() || null,
					assignedUserId: task.assignedUserId ?? null,
					status: task.status,
					priority: task.priority,
					dueDate: task.dueDate?.slice(0, 10) || null,
					isArchived: task.isArchived,
				},
			});
			onSaved();
			onClose();
		} catch (err) {
			setError(err instanceof ApiError ? err.message : "Failed to save task.");
			setSubmitting(false);
		}
	}

	return (
		<dialog
			ref={dialogRef}
			className="edit-task-dialog"
			aria-label="Edit task"
			// The press must start and end outside, so dragging a text selection out won't close it
			onMouseDown={(e) => {
				pressedBackdrop.current = e.target === e.currentTarget;
			}}
			onClick={(e) => {
				if (pressedBackdrop.current && e.target === e.currentTarget && !submitting) onClose();
			}}
			onCancel={(e) => {
				// Escape key
				e.preventDefault();
				if (!submitting) onClose();
			}}
		>
			{task ? (
				<form className="create-task" onSubmit={handleSubmit} noValidate>
					<h2 className="title">Edit Task</h2>

					<div className="grid grid-cols-2 gap-4">
						<div className="create-task__field">
							<label htmlFor="task-title">Title</label>
							<input
								id="task-title"
								type="text"
								value={task.title}
								onChange={(e) => update({ title: e.target.value })}
								maxLength={200}
								disabled={submitting}
							/>
						</div>

						<div className="create-task__field">
							<label>Matter</label>
							<p className="mt-[9px]">{task.matterName}</p>
						</div>
					</div>

					<div className="create-task__field">
						<label htmlFor="task-description">Description</label>
						<textarea
							id="task-description"
							rows={6}
							value={task.description ?? ""}
							onChange={(e) => update({ description: e.target.value })}
							disabled={submitting}
						/>
					</div>

					{isAdmin && (
						<AssigneePicker
								value={task.assignedUserId ?? null}
							onChange={(assignedUserId) => update({ assignedUserId })}
							disabled={submitting}
						/>
					)}

					<div className="create-task__row">
						<div className="create-task__field">
							<label htmlFor="task-status">Status</label>
							<select
								id="task-status"
								value={task.status}
								onChange={(e) => update({ status: e.target.value as TaskDto["status"] })}
								disabled={submitting}
							>
								{Object.entries(STATUS_LABEL).map(([value, label]) => (
									<option key={value} value={value}>
										{label}
									</option>
								))}
							</select>
						</div>

						<div className="create-task__field">
							<label htmlFor="task-priority">Priority</label>
							<select
								id="task-priority"
								value={task.priority}
								onChange={(e) => update({ priority: e.target.value as TaskPriority })}
								disabled={submitting}
							>
								{PRIORITIES.map((p) => (
									<option key={p} value={p}>
										{p}
									</option>
								))}
							</select>
						</div>

						<div className="create-task__field">
							<label htmlFor="task-due">Due date</label>
							<input
								id="task-due"
								type="date"
								value={task.dueDate?.slice(0, 10) ?? ""}
								onChange={(e) => update({ dueDate: e.target.value || null })}
								disabled={submitting}
							/>
						</div>

						<div className="create-task__field">
							<label>Archive</label>
							<select
								id="archived"
								value={String(task.isArchived)}
								onChange={(e) => setTask({ ...task, isArchived: e.target.value === "true" })}
							>
								<option value="false">Active</option>
								<option value="true">Archived</option>
							</select>						</div>
					</div>

					{error && (
						<p className="task-message task-message--error" role="alert">
							{error}
						</p>
					)}

					<div className="create-task__actions">
						<button
							type="button"
							className="task-btn task-btn--ghost"
							onClick={onClose}
							disabled={submitting}
						>
							Cancel
						</button>
						<button type="submit" className="task-btn task-btn--primary" disabled={submitting}>
							{submitting ? "Saving…" : "Save changes"}
						</button>
					</div>
				</form>
			) : (
				<div className="create-task">
					<p className={`task-message ${error ? "task-message--error" : ""}`}>
						{error ?? "Loading…"}
					</p>
					<button type="button" className="task-btn task-btn--ghost" onClick={onClose}>
						Close
					</button>
				</div>
			)}
		</dialog>
	);
}