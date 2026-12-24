import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, useApi } from "../../../api/useApi";
import type { TaskDto } from "../../tasks/types";


export function useTasksForMatter(matterId: string) {
    const api = useApi();

    const [tasks, setTasks] = useState<TaskDto[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const requestId = useRef(0);

    const reload = useCallback(async () => {
        if (!matterId) {
            setTasks([]);
            return;
        }

        const id = ++requestId.current;

        setLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams();
            params.set("matterId", matterId);

            const data = await api<TaskDto[]>(
                `/api/tasks?${params.toString()}`
            );

            if (id !== requestId.current) return;

            setTasks(data);
        } catch (err) {
            if (id !== requestId.current) return;

            setError(
                err instanceof ApiError
                    ? err.message
                    : "Failed to load matter tasks."
            );
        } finally {
            if (id === requestId.current) setLoading(false);
        }
    }, [api, matterId]);

    useEffect(() => {
        const timeoutId = setTimeout(() => { reload(); }, 0);

        return () => {
            clearTimeout(timeoutId);
            requestId.current++;
        };
    }, [reload]);

    return { tasks, loading, error, reload };
}