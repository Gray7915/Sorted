import { useEffect, useRef, useState } from "react";
import { ApiError, useApi } from "../../api/useApi";
import { useMe } from "../../auth/FirmGate";

import type { MatterDto } from "./types";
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

	const [task, setTask] = useState<MatterDto | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;

		(async () => {
			try {
				const data = await api<MatterDto>(`/api/tasks/${matterId}`);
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
	}, [api, matterId]);

	return <dialog><div>test</div></dialog>
}