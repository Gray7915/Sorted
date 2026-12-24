import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, useApi } from "../../api/useApi";
import { useMe } from "../../auth/FirmGate";
import { MultiSelect } from "../../components/MultiSelect";
import type { MatterDto } from "./types";
import { TaskList } from "../tasks/components/TaskList";
import { useTasksForMatter } from "./hooks/useTasksForMatter";
import type { TaskStatus } from "../tasks/types";

import "../tasks/Tasks.css";
import "../tasks/CreateTaskPage.css";
import "../tasks/EditTaskDialog.css";
import "./CreateMatterDialog.css";
import "./EditMatterPage.css"

// Assumed shape of GET /api/clients and GET /api/users. Adjust to match your endpoints.
interface Option {
	id: string;
	name: string;
}

function useOptions(path: string, label: string, enabled = true) {
	const api = useApi();
	const [options, setOptions] = useState<Option[]>([]);
	const [loading, setLoading] = useState(enabled);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!enabled) return;
		let cancelled = false;

		(async () => {
			try {
				const data = await api<Option[]>(path);
				if (!cancelled) setOptions(data);
			} catch (err) {
				if (!cancelled) {
					setError(err instanceof ApiError ? err.message : `Failed to load ${label}.`);
				}
			} finally {
				if (!cancelled) setLoading(false);
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [api, path, label, enabled]);

	return { options, loading, error };
}


interface EditMatterDialogProps {
	matterId: string;
	onClose: () => void;
	onSaved: () => void;
}



export function EditMatterPage({ matterId, onClose, onSaved }: EditMatterDialogProps) {
	const api = useApi();
	const dialogRef = useRef<HTMLDialogElement>(null);
	const pressedBackdrop = useRef(false);
	const isAdmin = useMe().role === "Admin";

	const clients = useOptions("/api/clients", "clients");
	const users = useOptions("/api/users", "users", isAdmin);

	const [matter, setMatter] = useState<MatterDto | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const matterTasks = useTasksForMatter(matterId);
	const [statusError, setStatusError] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;

		(async () => {
			try {
				const data = await api<MatterDto>(`/api/matters/${matterId}`);
				if (!cancelled) setMatter(data);
			} catch (err) {
				if (!cancelled) {
					setError(err instanceof ApiError ? err.message : "Failed to load matter.");
				}
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [api, matterId]);

	// showModal() puts the dialog over the page and keeps keyboard focus inside it
	useEffect(() => {
		const dialog = dialogRef.current;
		dialog?.showModal();
		return () => dialog?.close();
	}, []);

	function update(changes: Partial<MatterDto>) {
		setMatter((current) => (current ? { ...current, ...changes } : current));
	}

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		if (!matter) return;

		const trimmedReference = matter.matterReference.trim();
		const trimmedName = matter.name.trim();
		if (!trimmedReference) return setError("Matter reference is required.");
		if (!trimmedName) return setError("Name is required.");

		setSubmitting(true);
		setError(null);

		try {
			await api<MatterDto>(`/api/matters/${matter.id}`, {
				method: "PUT",
				json: {
					matterReference: trimmedReference,
					name: trimmedName,
					isArchived: matter.isArchived,
					clientIds: matter.clientIds ?? [],
					// Non-admins can't see the user list, so leave assignments untouched
					...(isAdmin && { assignedUserIds: matter.assignedUserIds ?? [] }),
				},
			});
			onSaved();
			onClose();
		} catch (err) {
			setError(err instanceof ApiError ? err.message : "Failed to save matter.");
			setSubmitting(false);
		}
	}



	return (
		<dialog
			ref={dialogRef}
			className="edit-task-dialog"
			aria-label="Edit matter"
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
			{matter ? (
				<form className="create-task" onSubmit={handleSubmit} noValidate>
					<h2 className="title">Edit Matter</h2>
					<div className="detailsContainer">
						<div className="smallDetails">
							<div className="create-task__field">
								<label htmlFor="matter-reference">Matter reference</label>
								<input
									id="matter-reference"
									type="text"
									value={matter.matterReference}
									onChange={(e) => update({ matterReference: e.target.value })}
									disabled={submitting}
								/>
							</div>

							<div className="create-task__field">
								<label htmlFor="matter-name">Name</label>
								<input
									id="matter-name"
									type="text"
									value={matter.name}
									onChange={(e) => update({ name: e.target.value })}
									disabled={submitting}
								/>
							</div>

							<div className="create-task__field">
								<label htmlFor="archived">Archive</label>
								<select
									id="archived"
									value={String(matter.isArchived)}
									onChange={(e) => update({ isArchived: e.target.value === "true" })}
									disabled={submitting}
								>
									<option value="false">Active</option>
									<option value="true">Archived</option>
								</select>
							</div>
						</div>

						<div className="listDetails">
							<MultiSelect
								legend="Clients"
								{...clients}
								selected={matter.clientIds ?? []}
								onChange={(clientIds) => update({ clientIds })}
								disabled={submitting}
							/>

							{isAdmin && (
								<MultiSelect
									legend="Assigned users"
									{...users}
									selected={matter.assignedUserIds ?? []}
									onChange={(assignedUserIds) => update({ assignedUserIds })}
									disabled={submitting}
								/>
							)}
						</div>

						<div className="matterTasks">
							<h3>Tasks</h3>

							{matterTasks.loading && <p>Loading tasks...</p>}

							{matterTasks.error && (
								<p className="task-message task-message--error">
									{matterTasks.error}
								</p>
							)}

							<div className="tasks-scroll">
								<TaskList
									tasks={matterTasks.tasks}
									loading={matterTasks.loading}
									error={matterTasks.error}
									onStatusChange={changeStatus}
								/>
							</div>
						</div>
					</div>
					<p className="create-task__hint">
						Created {new Date(matter.createdAt).toLocaleString()} · Updated{" "}
						{new Date(matter.updatedAt).toLocaleString()}
					</p>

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

	async function changeStatus(id: string, status: TaskStatus) {
		setStatusError(null);

		try {
			await api(`/api/tasks/${id}/status`, {
				method: "PUT",
				json: { status },
			});

			matterTasks.reload();
		} catch {
			setStatusError("Couldn't update the status. Try again.");
		}
	}
}