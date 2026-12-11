import { useEffect, useState } from "react";
import { ApiError, useApi } from "../../../api/useApi";

// Assumed shape of GET /api/users. Adjust to match your team/users endpoint.
export interface UserOption {
  id: string;
  displayName: string;
  email?: string | null;
}

interface AssigneePickerProps {
  value: string | null;
  onChange: (userId: string | null) => void;
  disabled?: boolean;
}

/** Admin-only "Assign to" dropdown. Styled by the .create-task__* classes in CreateTaskPage.css. */
export function AssigneePicker({ value, onChange, disabled = false }: AssigneePickerProps) {
  const api = useApi();

  const [users, setUsers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await api<UserOption[]>("/api/users");
        if (!cancelled) setUsers(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load users.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [api]);

  return (
    <div className="create-task__field">
      <label htmlFor="task-assignee">
        Assign to <span className="create-task__optional">(optional)</span>
      </label>
      <select
        id="task-assignee"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        disabled={loading || disabled}
      >
        <option value="">{loading ? "Loading users…" : "Unassigned"}</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.displayName}
            {u.email ? ` ${u.email}` : ""}
          </option>
        ))}
      </select>
      {error && <span className="create-task__hint create-task__hint--error">{error}</span>}
    </div>
  );
}