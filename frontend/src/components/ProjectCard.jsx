import { useNavigate } from "react-router-dom";

const ProjectCard = ({ project }) => {
  const navigate = useNavigate();

  return (
    <div
      className="project-card"
      onClick={() => navigate(`/projects/${project._id}`)}
    >
      <h3>{project.name}</h3>

      <p>{project.description}</p>

      <p>Members: {project.members?.length || 0}</p>

      <small>Created: {new Date(project.createdAt).toLocaleDateString()}</small>
    </div>
  );
};

export default ProjectCard;
