import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ApiError, useApi } from "../../api/useApi";
import { PRIORITIES } from "./types";
import type { TaskDto, TaskPriority } from "./types";
import "./Tasks.css";
import "./CreateTaskPage.css";

// Assumed shape of GET /api/matters. Adjust the fields to match your matters endpoint.
interface MatterOption {
  id: string;
  title: string;
}

export function CreateTaskPage() {
  const api = useApi();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [matters, setMatters] = useState<MatterOption[]>([]);
  const [mattersLoading, setMattersLoading] = useState(true);
  const [mattersError, setMattersError] = useState<string | null>(null);

  // /tasks/create?matterId=... pre-selects the matter (handy from a matter page)
  const [matterId, setMatterId] = useState(searchParams.get("matterId") ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [dueDate, setDueDate] = useState(""); // "YYYY-MM-DD" from <input type="date">

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await api<MatterOption[]>("/api/matters");
        if (!cancelled) setMatters(data);
      } catch (err) {
        if (!cancelled) {
          setMattersError(err instanceof ApiError ? err.message : "Failed to load matters.");
        }
      } finally {
        if (!cancelled) setMattersLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [api]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!matterId) return setError("Please choose a matter.");
    if (!trimmedTitle) return setError("Title is required.");

    setSubmitting(true);
    setError(null);

    try {
      await api<TaskDto>("/api/tasks", {
        method: "POST",
        body: JSON.stringify({
          matterId,
          title: trimmedTitle,
          description: description.trim() || null,
          assignedUserId: null, // add an assignee picker once you have a users/team endpoint
          priority,
          dueDate: dueDate || null,
        }),
      });
      navigate("/tasks");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create task.");
      setSubmitting(false);
    }
  }

  return (
    <div className="tasks-page">
      <div className="tasks-page__header">
        <h2 className="title">Create Task</h2>
      </div>

      <form className="create-task" onSubmit={handleSubmit} noValidate>
        <div className="create-task__field">
          <label htmlFor="task-matter">Matter</label>
          <select
            id="task-matter"
            value={matterId}
            onChange={(e) => setMatterId(e.target.value)}
            disabled={mattersLoading || submitting}
            required
          >
            <option value="">
              {mattersLoading ? "Loading matters…" : "Select a matter"}
            </option>
            {matters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
          {mattersError && <span className="create-task__hint create-task__hint--error">{mattersError}</span>}
        </div>

        <div className="create-task__field">
          <label htmlFor="task-title">Title</label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            disabled={submitting}
            required
          />
        </div>

        <div className="create-task__field">
          <label htmlFor="task-description">
            Description <span className="create-task__optional">(optional)</span>
          </label>
          <textarea
            id="task-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="create-task__row">
          <div className="create-task__field">
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              disabled={submitting}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="create-task__field">
            <label htmlFor="task-due">
              Due date <span className="create-task__optional">(optional)</span>
            </label>
            <input
              id="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              disabled={submitting}
            />
          </div>
        </div>

        {error && (
          <p className="task-message task-message--error" role="alert">
            {error}
          </p>
        )}

        <div className="create-task__actions">
          <button
            type="button"
            className="task-btn task-btn--ghost"
            onClick={() => navigate("/tasks")}
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="task-btn task-btn--primary" disabled={submitting}>
            {submitting ? "Creating…" : "Create Task"}
          </button>
        </div>
      </form>
    </div>
  );
}