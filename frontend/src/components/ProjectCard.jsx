import { useNavigate } from "react-router-dom";

const ProjectCard = ({ project }) => {
  const navigate = useNavigate();

  const memberCount = project.members?.length || 0;

  const createdDate = project.createdAt
    ? new Date(project.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Date unavailable";

  return (
    <article
      className="project-card"
      onClick={() => navigate(`/projects/${project._id}`)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate(`/projects/${project._id}`);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open project ${project.name}`}
    >
      {/* Card header */}
      <div className="project-card-header">
        <div className="project-icon">
          <span>▤</span>
        </div>

        <span className="project-status">
          <span className="status-dot"></span>
          Active
        </span>
      </div>

      {/* Project details */}
      <div className="project-card-content">
        <h3>{project.name}</h3>

        <p className="project-description">
          {project.description || "No project description available."}
        </p>
      </div>

      {/* Card footer */}
      <div className="project-card-footer">
        <div className="project-members">
          <div className="member-avatar">
            <span>👥</span>
          </div>

          <span>
            {memberCount} {memberCount === 1 ? "Member" : "Members"}
          </span>
        </div>

        <span className="project-date">{createdDate}</span>
      </div>

      {/* Bottom action */}
      <div className="project-card-action">
        <span>View project</span>
        <span className="project-arrow">→</span>
      </div>
    </article>
  );
};

export default ProjectCard;
