const TaskCard = ({ task, onStatusChange }) => {
  const nextStatus = {
    TODO: "IN_PROGRESS",
    IN_PROGRESS: "DONE",
    DONE: "TODO",
  };

  return (
    <div className="task-card">
      <h4>{task.title}</h4>

      <p>{task.description}</p>

      <span className={`priority ${task.priority.toLowerCase()}`}>
        {task.priority}
      </span>

      <p>Assigned to: {task.assignedTo?.name || "Unassigned"}</p>

      <button onClick={() => onStatusChange(task._id, nextStatus[task.status])}>
        Move to {nextStatus[task.status].replace("_", " ")}
      </button>
    </div>
  );
};

export default TaskCard;
