import { PRIORITIES } from "../types";
import type { SortMode, TaskPriority } from "../types";
import "../Tasks.css";
import { useEffect, useState } from "react";
import { useApi } from "../../../api/useApi";

interface TaskFiltersProps {
    priority: TaskPriority | "";
    sortMode: SortMode;
    includeArchived: boolean;
    loading?: boolean;
    onPriorityChange: (value: TaskPriority | "") => void;
    onSortModeChange: (value: SortMode) => void;
    matterId: string;
    onMatterChange: (value: string) => void;
    onIncludeArchivedChange: (value: boolean) => void;
    onRefresh: () => void;
}

export function TaskFilters({
    priority,
    sortMode,
    includeArchived,
    loading = false,
    onPriorityChange,
    onSortModeChange,
    matterId,
    onMatterChange,
    onIncludeArchivedChange,
    onRefresh,
}: TaskFiltersProps) {
    const api = useApi();
    const [matters, setMatters] = useState<{ id: string; name: string }[]>([]);

    useEffect(() => {
        api<{ id: string; name: string }[]>("/api/matters")
            .then(setMatters)
            .catch((err) => console.error("Failed to load matters", err));
    }, [api]);

    return (
        <>
            <label className="task-filters__field">
                Show
                <select
                    value={priority}
                    onChange={(e) => onPriorityChange(e.target.value as TaskPriority | "")}
                >
                    <option value="">All</option>
                    {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                            {p}
                        </option>
                    ))}
                </select>
            </label>

            <label className="task-filters__field">
                Sort
                <select value={sortMode} onChange={(e) => onSortModeChange(e.target.value as SortMode)}>
                    <option value="none">Default</option>
                    <option value="priorityDesc">Priority (high → low)</option>
                    <option value="priorityAsc">Priority (low → high)</option>
                </select>
            </label>

            <label className="task-filters__field">
                Matter
                <select value={matterId} onChange={(e) => onMatterChange(e.target.value)}>
                    <option value="">All matters</option>
                    {matters.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                </select>
            </label>

            <label className="task-filters__field">
                Include archived
                <input
                    type="checkbox"
                    checked={includeArchived}
                    onChange={(e) => onIncludeArchivedChange(e.target.checked)}
                />
            </label>

            <button
                type="button"
                className="task-btn task-btn--ghost"
                onClick={onRefresh}
                disabled={loading}
            >
                Refresh
            </button>
        </>
    );
}