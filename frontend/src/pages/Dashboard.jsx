import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";
import { getProjects } from "../services/projectService";
import ProjectCard from "../components/ProjectCard";
import CreateProjectModal from "../components/CreateProjectModal";

import "./Dashboard.css";

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    getProjects()
      .then((data) => {
        if (active) setProjects(data);
      })
      .catch(() => {
        if (active) setError("Unable to load projects. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return projects;

    return projects.filter((project) => {
      const name = project.name || project.title || "";
      const description = project.description || "";

      return `${name} ${description}`.toLowerCase().includes(query);
    });
  }, [projects, search]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const firstName = user?.name?.split(" ")[0] || "there";
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">C</div>
          <span>CollabFlow</span>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <a href="#dashboard-home" className="sidebar-link active">
            <span>▦</span>
            Dashboard
          </a>

          <a href="#projects-section" className="sidebar-link">
            <span>▤</span>
            My Projects
          </a>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">ACCOUNT</p>

          <div className="sidebar-user">
            <div className="user-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <strong>{user?.name || "User"}</strong>
              <span>Workspace member</span>
            </div>
          </div>
        </div>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={handleLogout}>
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="dashboard-main">
        {/* Topbar */}
        <header className="dashboard-topbar">
          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>
          </div>

          <div className="topbar-user">
            <span>{user?.name || "User"}</span>
            <div className="user-avatar">{initials}</div>
          </div>
        </header>

        <div className="dashboard-content" id="dashboard-home">
          {/* Welcome section */}
          <section className="welcome-section">
            <div>
              <p className="welcome-eyebrow">YOUR WORKSPACE</p>
              <h1>Good to see you, {firstName}! 👋</h1>
              <p className="welcome-description">
                Manage your projects and collaborate with your team from one
                place.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowModal(true)}
            >
              <span>＋</span> New Project
            </button>
          </section>

          {/* Statistics */}
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue-icon">▤</div>
              <div>
                <p>Total Projects</p>
                <h2>{loading ? "..." : projects.length}</h2>
                <span>Projects in your workspace</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple-icon">✦</div>
              <div>
                <p>My Workspace</p>
                <h2>Active</h2>
                <span>Ready to collaborate</span>
              </div>
            </div>
          </section>

          {/* Projects */}
          <section className="projects-section" id="projects-section">
            <div className="projects-heading">
              <div>
                <h2>My Projects</h2>
                <p>Manage and organize all your projects.</p>
              </div>

              <div className="project-search">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {loading && (
              <div className="dashboard-message">
                <div className="loader"></div>
                <p>Loading your projects...</p>
              </div>
            )}

            {error && (
              <div className="dashboard-error">
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && projects.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">▤</div>
                <h3>Your workspace is ready!</h3>
                <p>
                  You haven't created any projects yet. Start your first project
                  and invite your team.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setShowModal(true)}
                >
                  ＋ Create your first project
                </button>
              </div>
            )}

            {!loading &&
              !error &&
              projects.length > 0 &&
              filteredProjects.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">⌕</div>
                  <h3>No matching projects</h3>
                  <p>Try searching with a different project name.</p>
                </div>
              )}

            {!loading && !error && filteredProjects.length > 0 && (
              <div className="project-grid">
                {filteredProjects.map((project) => (
                  <ProjectCard key={project._id} project={project} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Create project modal */}
      {showModal && (
        <CreateProjectModal
          onClose={() => setShowModal(false)}
          onCreated={(project) => {
            setProjects((previous) => [project, ...previous]);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;
