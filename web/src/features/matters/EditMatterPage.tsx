import { useEffect, useRef, useState } from "react";
import { ApiError, useApi } from "../../api/useApi";
import { useMe } from "../../auth/FirmGate";

import type { MatterDto } from "./types"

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

	const [matter, setMatter] = useState<MatterDto | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	useEffect(() => {
		let cancelled = false;

		(async () => {
			try {
				const data = await api<MatterDto>(`/api/matters/${matterId}`);
				if (!cancelled) setMatter(data);
			} catch (err) {
				if (!cancelled) {
					setError(err instanceof ApiError ? err.message : "Failed to load task.");
				}
			}
		})();

		return () => {
			cancelled = true;
		};
	}, [api, matterId]);

	return (
		<dialog
			ref={dialogRef}
			onClose={onClose}
			onMouseDown={(e) => {
				pressedBackdrop.current = e.target === e.currentTarget;
			}}
			onClick={(e) => {
				if (pressedBackdrop.current && e.target === e.currentTarget) {
					dialogRef.current?.close();
				}
			}}
			className="m-auto w-full max-w-lg rounded-lg p-0 backdrop:bg-black/50"
		>

			<div className="p-6">
				{error && (
					<p>{error}</p>
				)}

				{!matter && !error && (
					<p>Loading...</p>
				)}

				{matter && (
					<>
						<h2>Matter Details</h2>

						<dl className="grid grid-cols-2 gap-4">
							<div>
								<dt>Matter Reference</dt>
								<dd>{matter.matterReference}</dd>
							</div>

							<div>
								<dt>Name</dt>
								<dd>{matter.name}</dd>
							</div>

							<div>
								<dt>Archived</dt>
								<dd>{matter.isArchived ? "Yes" : "No"}</dd>
							</div>

							<div>
								<dt>Created At</dt>
								<dd>{new Date(matter.createdAt).toLocaleString()}</dd>
							</div>

							<div>
								<dt>Updated At</dt>
								<dd>{new Date(matter.updatedAt).toLocaleString()}</dd>
							</div>
						</dl>

						<hr />

						<h2>Clients</h2>

						{matter.clients?.length ? (
							<ul>
								{matter.clients.map((client, index) => (
									<li key={`${client}-${index}`}>
										{client}
									</li>
								))}
							</ul>
						) : (
							<p>No clients assigned.</p>
						)}

						<hr />

						<h2>Assigned Users</h2>

						{matter.users?.length ? (
							<ul>
								{matter.users.map((user, index) => (
									<li key={`${user}-${index}`}>
										{user}
									</li>
								))}
							</ul>
						) : (
							<p>No users assigned.</p>
						)}
					</>
				)}

				<button
					type="button"
					onClick={() => dialogRef.current?.close()}
				>
					Close
				</button>
			</div>

		</dialog>
	);
}