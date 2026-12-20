import TaskCard from "./TaskCard";

const KanbanColumn = ({ title, tasks, onStatusChange }) => {
  return (
    <div className="kanban-column">
      <h3>
        {title} ({tasks.length})
      </h3>

      {tasks.map((task) => (
        <TaskCard key={task._id} task={task} onStatusChange={onStatusChange} />
      ))}
    </div>
  );
};

export default KanbanColumn;
