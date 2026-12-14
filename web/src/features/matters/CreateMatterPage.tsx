import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ApiError, useApi } from "../../api/useApi";
import { useMe } from "../../auth/FirmGate";
import "../tasks/Tasks.css";
import "../tasks/CreateTaskPage.css";
import "./CreateMatterPage.css";

// Assumed shape of GET /api/clients and GET /api/users. Adjust to match your endpoints.
interface Option {
	id: string;
	name: string;
}

// Matches MatterDataTransferObject
interface MatterDto {
	id: string;
	firmId: string;
	matterReference: string;
	name: string;
	isArchived: boolean;
	createdAt: string;
	updatedAt: string;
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

export function CreateMatterPage() {
	const api = useApi();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();

	const me = useMe();
	const isAdmin = me.role === "Admin";

	const clients = useOptions("/api/clients", "clients");
	const users = useOptions("/api/users", "users", isAdmin);

	const [matterReference, setMatterReference] = useState("");
	const [name, setName] = useState("");
	// /matters/create?clientId=... pre-selects the client (handy from a client page)
	const [clientIds, setClientIds] = useState<string[]>(() => searchParams.getAll("clientId"));
	const [assignedUserIds, setAssignedUserIds] = useState<string[]>([]);

	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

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
			navigate("/matters");
		} catch (err) {
			setError(err instanceof ApiError ? err.message : "Failed to create matter.");
			setSubmitting(false);
		}
	}

	return (
		<div className="tasks-page">
			<div className="tasks-page__header">
				<h2 className="title">Create Matter</h2>
			</div>

			<form className="create-task" onSubmit={handleSubmit} noValidate>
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

				<CheckboxList
					legend="Clients"
					{...clients}
					selected={clientIds}
					onChange={setClientIds}
					disabled={submitting}
				/>

				{isAdmin && (
					<CheckboxList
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
						onClick={() => navigate("/matters")}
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
	);
}
