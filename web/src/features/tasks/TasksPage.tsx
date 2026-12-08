import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { TaskFilters } from "./components/TaskFilters";
import { TaskList } from "./components/TaskList";
import { useTasks } from "./hooks/useTasks";
import type { SortMode, TaskPriority } from "./types";
import { sortByPriority } from "./utils";
import "./Tasks.css";

export function TasksPage() {
  const navigate = useNavigate();

  const [priority, setPriority] = useState<TaskPriority | "">("");
  const [includeArchived, setIncludeArchived] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("none");

  // Priority and archived filtering happen server-side; sorting is client-side.
  const { tasks, loading, error, reload } = useTasks({ priority, includeArchived });
  const visibleTasks = useMemo(() => sortByPriority(tasks, sortMode), [tasks, sortMode]);

  return (
    <div className="tasks-page">
      <div className="tasks-page__header">
        <h2 className="title">Tasks</h2>
        <button
          type="button"
          className="task-btn task-btn--primary"
          onClick={() => navigate("/tasks/create")}
        >
          Create Task
        </button>
      </div>

      <TaskFilters
        priority={priority}
        sortMode={sortMode}
        includeArchived={includeArchived}
        loading={loading}
        onPriorityChange={setPriority}
        onSortModeChange={setSortMode}
        onIncludeArchivedChange={setIncludeArchived}
        onRefresh={reload}
      />

      <TaskList tasks={visibleTasks} loading={loading} error={error} />
    </div>
  );
}