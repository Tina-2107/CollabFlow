import useAuth from "../hooks/useAuth";

import { useEffect, useState } from "react";

import { getProjects } from "../services/projectService";
import ProjectCard from "../components/ProjectCard";
import CreateProjectModal from "../components/CreateProjectModal";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    getProjects()
      .then((data) => {
        if (active) setProjects(data);
      })
      .catch(() => {
        if (active) setError("Unable to load projects");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="dashboard">
      <header>
        <h1>My Workspace</h1>

        <div>
          <span>{user?.name}</span>

          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <section>
        <div className="section-heading">
          <h2>My Projects</h2>

          <button onClick={() => setShowModal(true)}>+ New Project</button>
        </div>

        {loading && <p>Loading projects...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && !error && projects.length === 0 && (
          <p>No projects yet. Create your first project.</p>
        )}

        <div className="project-grid">
          {projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      </section>

      {showModal && (
        <CreateProjectModal
          onClose={() => setShowModal(false)}
          onCreated={(project) => {
            setProjects((previous) => [project, ...previous]);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;
