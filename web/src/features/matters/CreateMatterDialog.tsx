import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError, useApi } from "../../api/useApi";
import { useMe } from "../../auth/FirmGate";
import "../tasks/Tasks.css";
import "../tasks/CreateTaskPage.css";
import "./CreateMatterDialog.css";
import type { MatterDto } from "./types";
import { MultiSelect } from "../../components/MultiSelect";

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


interface CreateMatterDialogProps {
	onClose: () => void;
	onCreated: () => void;
	/** Pre-selects clients (replaces the old ?clientId= query param, handy from a client page). */
	initialClientIds?: string[];
}

export function CreateMatterPage({
	onClose,
	onCreated,
	initialClientIds = [],
}: CreateMatterDialogProps) {
	const api = useApi();
	const dialogRef = useRef<HTMLDialogElement>(null);
	const pressedBackdrop = useRef(false);

	const me = useMe();
	const isAdmin = me.role === "Admin";

	const clients = useOptions("/api/clients", "clients");
	const users = useOptions("/api/users", "users", isAdmin);

	const [matterReference, setMatterReference] = useState("");
	const [name, setName] = useState("");
	const [clientIds, setClientIds] = useState<string[]>(initialClientIds);
	const [assignedUserIds, setAssignedUserIds] = useState<string[]>([]);

	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();

		const trimmedReference = matterReference.trim();
		const trimmedName = name.trim();
		if (!trimmedReference) return setError("Matter reference is required.");
		if (!trimmedName) return setError("Name is required.");

		setSubmitting(true);
		setError(null);

		try {
			await api<MatterDto>("/api/matters", {
				method: "POST",
				json: {
					matterReference: trimmedReference,
					name: trimmedName,
					clientIds,
					assignedUserIds: isAdmin ? assignedUserIds : [],
				},
			});
			onCreated();
			dialogRef.current?.close();
		} catch (err) {
			setError(err instanceof ApiError ? err.message : "Failed to create matter.");
			setSubmitting(false);
		}
	}

	return (
		<dialog
			ref={dialogRef}
			onClose={onClose}
			// Don't let Escape dismiss the dialog mid-request
			onCancel={(e) => {
				if (submitting) e.preventDefault();
			}}
			onMouseDown={(e) => {
				pressedBackdrop.current = e.target === e.currentTarget;
			}}
			onClick={(e) => {
				if (!submitting && pressedBackdrop.current && e.target === e.currentTarget) {
					dialogRef.current?.close();
				}
			}}
			className="m-auto w-full max-w-lg rounded-lg p-0 backdrop:bg-black/50"
		>
			<div className="p-6">
				<h2 className="title">Create Matter</h2>

				<form onSubmit={handleSubmit} noValidate>
					<div className="create-task__field">
						<label htmlFor="matter-reference">Matter reference</label>
						<input
							id="matter-reference"
							type="text"
							value={matterReference}
							onChange={(e) => setMatterReference(e.target.value)}
							disabled={submitting}
							required
						/>
					</div>

					<div className="create-task__field">
						<label htmlFor="matter-name">Name</label>
						<input
							id="matter-name"
							type="text"
							value={name}
							onChange={(e) => setName(e.target.value)}
							disabled={submitting}
							required
						/>
					</div>

					<MultiSelect
						legend="Clients"
						{...clients}
						selected={clientIds}
						onChange={setClientIds}
						disabled={submitting}
					/>

					{isAdmin && (
						<MultiSelect
							legend="Assigned users"
							{...users}
							selected={assignedUserIds}
							onChange={setAssignedUserIds}
							disabled={submitting}
						/>
					)}

					{error && (
						<p className="task-message task-message--error" role="alert">
							{error}
						</p>
					)}

					<div className="create-task__actions">
						<button
							type="button"
							className="task-btn task-btn--ghost"
							onClick={() => dialogRef.current?.close()}
							disabled={submitting}
						>
							Cancel
						</button>
						<button type="submit" className="task-btn task-btn--primary" disabled={submitting}>
							{submitting ? "Creating…" : "Create Matter"}
						</button>
					</div>
				</form>
			</div>
		</dialog>
	);
}