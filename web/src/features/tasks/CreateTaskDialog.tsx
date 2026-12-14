
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, useApi } from "../../api/useApi";
import { PRIORITIES } from "./types";
import type { TaskDto, TaskPriority } from "./types";
import { useMe } from "../../auth/FirmGate";
import { AssigneePicker } from "./components/AssigneePicker";
import "./Tasks.css";
import "./CreateTaskPage.css";
import "./EditTaskDialog.css";

interface MatterOption {
	id: string;
	matterReference: string;
	name: string;
	isArchived: boolean;
}

interface CreateTaskDialogProps {
	onClose: () => void;
	onSaved: () => void;
	initialMatterId?: string;
}

export function CreateTaskDialog({
	onClose,
	onSaved,
	initialMatterId = "",
}: CreateTaskDialogProps) {
	const api = useApi();
	const dialogRef = useRef<HTMLDialogElement>(null);
	const pressedBackdrop = useRef(false);

	const isAdmin = useMe().role === "Admin";

	const [matters, setMatters] = useState<MatterOption[]>([]);
	const [mattersLoading, setMattersLoading] = useState(true);
	const [mattersError, setMattersError] = useState<string | null>(null);

	const [matterId, setMatterId] = useState(initialMatterId);
	const [assignedUserId, setAssignedUserId] = useState<string | null>(null);
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [priority, setPriority] = useState<TaskPriority>("Medium");
	const [dueDate, setDueDate] = useState("");

	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Load available matters
	useEffect(() => {
		let cancelled = false;

		(async () => {
			try {
				const data = await api<MatterOption[]>("/api/matters");
				if (!cancelled) setMatters(data);
			} catch (err) {
				if (!cancelled) {
					setMattersError(
						err instanceof ApiError
							? err.message
							: "Failed to load matters."
					);
				}
			} finally {
				if (!cancelled) setMattersLoading(false);
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [api]);

	// Open modal
	useEffect(() => {
		const dialog = dialogRef.current;
		dialog?.showModal();

		return () => dialog?.close();
	}, []);

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();

		const trimmedTitle = title.trim();

		if (!matterId) return setError("Please choose a matter.");
		if (!trimmedTitle) return setError("Title is required.");

		setSubmitting(true);
		setError(null);

		try {
			await api<TaskDto>("/api/tasks", {
				method: "POST",
				json: {
					matterId,
					title: trimmedTitle,
					description: description.trim() || null,
					assignedUserId: isAdmin ? assignedUserId : null,
					priority,
					dueDate: dueDate || null,
				},
			});

			onSaved();
			onClose();
		} catch (err) {
			setError(
				err instanceof ApiError
					? err.message
					: "Failed to create task."
			);
			setSubmitting(false);
		}
	}

	return (
		<dialog
			ref={dialogRef}
			className="edit-task-dialog"
			aria-label="Create task"
			onMouseDown={(e) => {
				pressedBackdrop.current = e.target === e.currentTarget;
			}}
			onClick={(e) => {
				if (
					pressedBackdrop.current &&
					e.target === e.currentTarget &&
					!submitting
				) {
					onClose();
				}
			}}
			onCancel={(e) => {
				e.preventDefault();
				if (!submitting) onClose();
			}}
		>
			<form className="create-task" onSubmit={handleSubmit} noValidate>
				<h2 className="title">Create Task</h2>

				<div className="create-task__field">
					<label htmlFor="task-matter">Matter</label>
					<select
						id="task-matter"
						value={matterId}
						onChange={(e) => setMatterId(e.target.value)}
						disabled={mattersLoading || submitting}
						required
					>
						<option value="">
							{mattersLoading
								? "Loading matters…"
								: "Select a matter"}
						</option>

						{matters
							.filter((m) => !m.isArchived)
							.map((m) => (
								<option key={m.id} value={m.id}>
									{m.matterReference}: {m.name}
								</option>
							))}
					</select>

					{mattersError && (
						<span className="create-task__hint create-task__hint--error">
							{mattersError}
						</span>
					)}
				</div>

				{isAdmin && (
					<AssigneePicker
						value={assignedUserId}
						onChange={setAssignedUserId}
						disabled={submitting}
					/>
				)}

				<div className="create-task__field">
					<label htmlFor="task-title">Title</label>
					<input
						id="task-title"
						type="text"
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						maxLength={200}
						disabled={submitting}
						required
					/>
				</div>

				<div className="create-task__field">
					<label htmlFor="task-description">
						Description{" "}
						<span className="create-task__optional">(optional)</span>
					</label>
					<textarea
						id="task-description"
						rows={4}
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						disabled={submitting}
					/>
				</div>

				<div className="create-task__row">
					<div className="create-task__field">
						<label htmlFor="task-priority">Priority</label>
						<select
							id="task-priority"
							value={priority}
							onChange={(e) =>
								setPriority(e.target.value as TaskPriority)
							}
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
						<label htmlFor="task-due">
							Due date{" "}
							<span className="create-task__optional">(optional)</span>
						</label>
						<input
							id="task-due"
							type="date"
							value={dueDate}
							onChange={(e) => setDueDate(e.target.value)}
							disabled={submitting}
						/>
					</div>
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

					<button
						type="submit"
						className="task-btn task-btn--primary"
						disabled={submitting || mattersLoading}
					>
						{submitting ? "Creating…" : "Create Task"}
					</button>
				</div>
			</form>
		</dialog>
	);
}
