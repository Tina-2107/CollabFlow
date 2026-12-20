import TaskCard from "./TaskCard";

const COLUMN_CONFIG = {
  TODO: {
    title: "To Do",
    color: "todo",
    description: "Tasks waiting to be started",
  },
  IN_PROGRESS: {
    title: "In Progress",
    color: "progress",
    description: "Currently being worked on",
  },
  DONE: {
    title: "Completed",
    color: "done",
    description: "Successfully completed",
  },
};

const KanbanColumn = ({
  title,
  tasks = [],
  onStatusChange,
  onDelete,
  onOpenTask,
  busyTaskId = "",
}) => {
  const config = COLUMN_CONFIG[title] || {
    title: title.replaceAll("_", " "),
    color: "todo",
    description: "Project tasks",
  };

  return (
    <section className={`kanban-column ${config.color}-column`}>
      <div className="kanban-column-header">
        <div className="column-title-group">
          <span className={`column-status-dot ${config.color}-dot`} />
          <h3>{config.title}</h3>
          <span className="column-count">{tasks.length}</span>
        </div>

        <p>{config.description}</p>
      </div>

      <div className="kanban-column-tasks">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onStatusChange={onStatusChange}
              onDelete={onDelete}
              onOpen={onOpenTask}
              busy={busyTaskId === task._id}
            />
          ))
        ) : (
          <div className="column-empty-state">
            <span className="empty-state-icon">＋</span>
            <p>No tasks yet</p>
            <small>Tasks will appear here</small>
          </div>
        )}
      </div>
    </section>
  );
};

export default KanbanColumn;
