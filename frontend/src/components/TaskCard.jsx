import useAuth from "../hooks/useAuth";

const STATUS_LABELS = {
  TODO: "In Progress",
  IN_PROGRESS: "Completed",
  DONE: "To Do",
};

const NEXT_STATUS = {
  TODO: "IN_PROGRESS",
  IN_PROGRESS: "DONE",
  DONE: "TODO",
};

const TaskCard = ({ task, onStatusChange, onDelete, onOpen, busy = false }) => {
  const { user } = useAuth();

  const priority = task.priority?.toLowerCase() || "medium";
  const next = NEXT_STATUS[task.status];

  const assignee = task.assignedTo?.name || "Unassigned";

  const initials =
    assignee === "Unassigned"
      ? "?"
      : assignee
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();

  // Support populated and unpopulated MongoDB references
  const creatorId = task.createdBy?._id || task.createdBy?.id || task.createdBy;

  const currentUserId = user?._id || user?.id;

  const isCreator =
    creatorId && currentUserId && String(creatorId) === String(currentUserId);

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
    );

    if (confirmed) {
      onDelete?.(task._id);
    }
  };

  return (
    <article
      className="task-card"
      onClick={() => {
        if (!busy) onOpen?.(task);
      }}
      onKeyDown={(e) => {
        if (!busy && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpen?.(task);
        }
      }}
      role="button"
      tabIndex={0}
      aria-busy={busy}
      style={{ cursor: busy ? "wait" : "pointer" }}
    >
      <div className="task-card-top">
        <span className={`task-priority priority-${priority}`}>
          <span className="priority-dot" />
          {task.priority || "MEDIUM"}
        </span>

        <span className="task-menu-label">
          {task.status?.replaceAll("_", " ")}
        </span>
      </div>

      <div className="task-card-content">
        <h4>{task.title}</h4>

        {task.description && (
          <p className="task-description">{task.description}</p>
        )}
      </div>

      <div className="task-card-footer">
        <div className="task-assignee">
          <span className="assignee-avatar">{initials}</span>
          <span>{assignee}</span>
        </div>

        <button
          type="button"
          className="task-move-button"
          disabled={!next || busy}
          onClick={(e) => {
            e.stopPropagation();
            onStatusChange(task._id, next);
          }}
        >
          {busy ? "Updating…" : STATUS_LABELS[task.status] || "Change status"}
          {!busy && <span aria-hidden="true">→</span>}
        </button>
      </div>

      {isCreator && (
        <div className="task-card-actions">
          <button
            type="button"
            className="task-delete-button"
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
          >
            <span aria-hidden="true">🗑</span>
            Delete task
          </button>
        </div>
      )}
    </article>
  );
};

export default TaskCard;
