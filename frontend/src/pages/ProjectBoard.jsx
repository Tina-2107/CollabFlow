import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { getProjectById } from "../services/projectService";
import { getTasks, updateTaskStatus } from "../services/taskService";

import KanbanColumn from "../components/KanbanColumn";
import CreateTaskModal from "../components/CreateTaskModal";

const STATUSES = ["TODO", "IN_PROGRESS", "DONE"];

const ProjectBoard = () => {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([getProjectById(id), getTasks(id)])
      .then(([projectData, taskData]) => {
        if (cancelled) return;
        setProject(projectData);
        setTasks(taskData);
      })
      .catch((error) => {
        if (!cancelled) {
          setError(error.response?.data?.message || "Unable to load project");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Update task status
  const handleStatusChange = async (taskId, status) => {
    try {
      const updatedTask = await updateTaskStatus(id, taskId, status);

      setTasks((previous) =>
        previous.map((task) => (task._id === taskId ? updatedTask : task)),
      );
    } catch (error) {
      setError(error.response?.data?.message || "Unable to update task");
    }
  };

  if (loading) return <p>Loading project...</p>;

  if (error && !project) return <p>{error}</p>;

  if (!project) return <p>Project not found.</p>;

  return (
    <div className="project-board">
      <header>
        <h1>{project.name}</h1>

        <button onClick={() => setShowModal(true)}>+ Add Task</button>
      </header>

      {error && <p className="error">{error}</p>}

      <div className="kanban-board">
        {STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            title={status.replace("_", " ")}
            tasks={tasks.filter((task) => task.status === status)}
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>

      {showModal && (
        <CreateTaskModal
          projectId={id}
          members={project.members}
          onClose={() => setShowModal(false)}
          onCreated={(task) => {
            setTasks((previous) => [task, ...previous]);
          }}
        />
      )}
    </div>
  );
};

export default ProjectBoard;
