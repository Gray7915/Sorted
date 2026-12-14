import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, useApi } from "../../../api/useApi";
import type { MatterDto } from "../types";

// Matches MatterListDto from GET /api/matters


export function useMatters() {
	const api = useApi();

	const [matters, setMatters] = useState<MatterDto[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Incremented for every request, so a slow older response can't overwrite a newer one.
	const requestId = useRef(0);

	const reload = useCallback(async () => {
		const id = ++requestId.current;
		setLoading(true);
		setError(null);

		try {
			const data = await api<MatterDto[]>("/api/matters");
			if (id !== requestId.current) return; // stale response
			setMatters(data);
		} catch (err) {
			if (id !== requestId.current) return;
			setError(err instanceof ApiError ? err.message : "Failed to load matters.");
		} finally {
			if (id === requestId.current) setLoading(false);
		}
	}, [api]);

	useEffect(() => {
		reload();
		return () => {
			requestId.current++;
		};
	}, [reload]);

	return { matters, loading, error, reload };
}
