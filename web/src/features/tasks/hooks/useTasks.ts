import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, useApi } from "../../../api/useApi";
import type { TaskDto, TaskFilterState } from "../types";

export function useTasks({ includeArchived }: TaskFilterState) {
  const api = useApi();

  const [tasks, setTasks] = useState<TaskDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Incremented for every request, so a slow older response can't overwrite a newer one.
  const requestId = useRef(0);

  const reload = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);

    try {
      // Only add the params that are set. The server treats missing ones as "no filter".
      const params = new URLSearchParams();
      if (includeArchived) params.set("includeArchived", "true");
      const qs = params.toString();

      const data = await api<TaskDto[]>(`/api/tasks${qs ? `?${qs}` : ""}`);
      if (id !== requestId.current) return; // stale response
      setTasks(data);
    } catch (err) {
      if (id !== requestId.current) return;
      setError(err instanceof ApiError ? err.message : "Failed to load tasks.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [api, includeArchived]);

  // Load on mount and whenever a filter changes. Cleanup invalidates in-flight requests.
  useEffect(() => {
    const timeoutId = setTimeout(() => { reload(); }, 0);

    return () => {
      clearTimeout(timeoutId);
      requestId.current++;
    };
  }, [reload]);

  return { tasks, loading, error, reload };
}