import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { getProjectById } from "../services/projectService";
import {
  getTasks,
  updateTaskStatus,
  deleteTask,
} from "../services/taskService";

import KanbanColumn from "../components/KanbanColumn";
import CreateTaskModal from "../components/CreateTaskModal";

import "./ProjectBoard.css";
import Navbar from "../components/Navbar";

const STATUSES = ["TODO", "IN_PROGRESS", "DONE"];

const ProjectBoard = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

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

  const handleStatusChange = async (taskId, status) => {
    setError("");

    try {
      const updatedTask = await updateTaskStatus(id, taskId, status);

      setTasks((previous) =>
        previous.map((task) => (task._id === taskId ? updatedTask : task)),
      );
    } catch (error) {
      setError(error.response?.data?.message || "Unable to update task");
    }
  };
  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(id, taskId);

      setTasks((previous) => previous.filter((task) => task._id !== taskId));

      setError("");
    } catch (error) {
      setError(error.response?.data?.message || "Unable to delete task");
    }
  };

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return tasks;

    return tasks.filter((task) =>
      `${task.title || ""} ${task.description || ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [tasks, search]);

  const todoCount = tasks.filter((task) => task.status === "TODO").length;

  const progressCount = tasks.filter(
    (task) => task.status === "IN_PROGRESS",
  ).length;

  const doneCount = tasks.filter((task) => task.status === "DONE").length;

  const progressPercentage = tasks.length
    ? Math.round((doneCount / tasks.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="board-loading">
        <div className="board-loader"></div>
        <p>Loading your project...</p>
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="board-error">
        <h2>Unable to load project</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!project) {
    return <div className="board-error">Project not found.</div>;
  }

  return (
    <div className="project-board-page">
      {/* Top navigation */}
      <Navbar />

      <main className="board-content">
        {/* Breadcrumb */}
        <div className="board-breadcrumb">
          <span onClick={() => navigate("/dashboard")}>Workspace</span>
          <span>/</span>
          <span className="current-breadcrumb">{project.name}</span>
        </div>

        {/* Project header */}
        <section className="board-project-header">
          <div className="board-project-info">
            <div className="board-project-icon">▤</div>

            <div>
              <span className="board-eyebrow">PROJECT WORKSPACE</span>
              <h1>{project.name}</h1>

              <p>
                {project.description ||
                  "Organize tasks and collaborate with your team."}
              </p>
            </div>
          </div>

          <button
            className="board-primary-button"
            onClick={() => setShowModal(true)}
          >
            ＋ Add Task
          </button>
        </section>

        {/* Statistics */}
        <section className="board-stats">
          <div className="board-stat-card">
            <div className="board-stat-icon total-stat-icon">▤</div>
            <div>
              <span>Total Tasks</span>
              <h2>{tasks.length}</h2>
            </div>
          </div>

          <div className="board-stat-card">
            <div className="board-stat-icon todo-stat-icon">○</div>
            <div>
              <span>To Do</span>
              <h2>{todoCount}</h2>
            </div>
          </div>

          <div className="board-stat-card">
            <div className="board-stat-icon progress-stat-icon">◷</div>
            <div>
              <span>In Progress</span>
              <h2>{progressCount}</h2>
            </div>
          </div>

          <div className="board-stat-card">
            <div className="board-stat-icon done-stat-icon">✓</div>
            <div>
              <span>Completed</span>
              <h2>{doneCount}</h2>
            </div>
          </div>
        </section>

        {/* Progress */}
        <section className="board-progress-section">
          <div className="board-progress-heading">
            <span>Project Progress</span>
            <strong>{progressPercentage}%</strong>
          </div>

          <div className="board-progress-track">
            <div
              className="board-progress-fill"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </section>

        {/* Kanban heading */}
        <section className="kanban-section">
          <div className="kanban-toolbar">
            <div>
              <h2>Task Board</h2>
              <p>Track and manage your project tasks.</p>
            </div>

            <div className="board-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="board-inline-error">{error}</div>}

          {/* Kanban columns */}
          <div className="kanban-board">
            {STATUSES.map((status) => (
              <KanbanColumn
                key={status}
                title={status}
                tasks={filteredTasks.filter((task) => task.status === status)}
                onStatusChange={handleStatusChange}
                onDelete={handleDeleteTask}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Create task modal */}
      {showModal && (
        <CreateTaskModal
          projectId={id}
          members={project.members}
          onClose={() => setShowModal(false)}
          onCreated={(task) => {
            setTasks((previous) => [task, ...previous]);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export default ProjectBoard;
