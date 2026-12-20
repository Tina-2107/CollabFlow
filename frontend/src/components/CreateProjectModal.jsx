import { useState } from "react";
import { createProject } from "../services/projectService";

const CreateProjectModal = ({ onClose, onCreated }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!name.trim()) {
      setError("Project name is required");
      return;
    }

    setLoading(true);

    try {
      const project = await createProject({
        name: name.trim(),
        description: description.trim(),
      });

      onCreated(project);
      onClose();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to create project");
    } finally {
      setLoading(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !loading) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <form className="create-project-modal" onSubmit={handleSubmit}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-heading">
            <div className="modal-icon">✦</div>

            <div>
              <h2>Create a New Project</h2>
              <p>Set up a workspace for your next great idea.</p>
            </div>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {error && (
            <div className="modal-error">
              <span>!</span>
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="project-name">
              Project Name <span>*</span>
            </label>

            <input
              id="project-name"
              type="text"
              placeholder="e.g. AI Documentation Generator"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              disabled={loading}
              required
              autoFocus
            />

            <small>Choose a clear name for your project.</small>
          </div>

          <div className="form-group">
            <label htmlFor="project-description">Project Description</label>

            <textarea
              id="project-description"
              placeholder="What is this project about? Describe your goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={500}
              disabled={loading}
            />

            <small>{description.length}/500 characters</small>
          </div>

          <div className="project-info-box">
            <span>ⓘ</span>
            <p>
              You can invite team members and manage tasks after creating your
              project.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button
            type="button"
            className="modal-cancel"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="modal-submit"
            disabled={loading || !name.trim()}
          >
            {loading ? (
              <>
                <span className="button-spinner"></span>
                Creating...
              </>
            ) : (
              <>＋ Create Project</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateProjectModal;
