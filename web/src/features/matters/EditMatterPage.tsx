import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, useApi } from "../../api/useApi";
import { useMe } from "../../auth/FirmGate";
import type { MatterDto } from "./types";
import "../tasks/Tasks.css";
import "../tasks/CreateTaskPage.css";
import "../tasks/EditTaskDialog.css";
import "./CreateMatterDialog.css";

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

interface CheckboxListProps {
	legend: string;
	options: Option[];
	loading: boolean;
	error: string | null;
	selected: string[];
	onChange: (ids: string[]) => void;
	disabled: boolean;
}

function CheckboxList({
	legend,
	options,
	loading,
	error,
	selected,
	onChange,
	disabled,
}: CheckboxListProps) {
	function toggle(id: string) {
		onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
	}

	return (
		<fieldset className="create-matter__fieldset" disabled={disabled}>
			<legend>
				{legend} <span className="create-task__optional">(optional)</span>
			</legend>

			{loading && <span className="create-task__hint">Loading…</span>}
			{error && <span className="create-task__hint create-task__hint--error">{error}</span>}
			{!loading && !error && options.length === 0 && (
				<span className="create-task__hint">None available yet.</span>
			)}

			{options.length > 0 && (
				<div className="create-matter__options">
					{options.map((o) => (
						<label key={o.id} className="create-matter__option">
							<input
								type="checkbox"
								checked={selected.includes(o.id)}
								onChange={() => toggle(o.id)}
							/>
							{o.name}
						</label>
					))}
				</div>
			)}
		</fieldset>
	);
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

					<div className="grid grid-cols-2 gap-4">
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
					</div>

					<label className="create-matter__option">
						<input
							type="checkbox"
							checked={matter.isArchived}
							onChange={(e) => update({ isArchived: e.target.checked })}
							disabled={submitting}
						/>
						Archived
					</label>

					<CheckboxList
						legend="Clients"
						{...clients}
						selected={matter.clientIds ?? []}
						onChange={(clientIds) => update({ clientIds })}
						disabled={submitting}
					/>

					{isAdmin && (
						<CheckboxList
							legend="Assigned users"
							{...users}
							selected={matter.assignedUserIds ?? []}
							onChange={(assignedUserIds) => update({ assignedUserIds })}
							disabled={submitting}
						/>
					)}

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
}