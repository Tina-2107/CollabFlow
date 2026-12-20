import { useState } from "react";
import { createTask } from "../services/taskService";

const CreateTaskModal = ({ projectId, members = [], onClose, onCreated }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [assignedTo, setAssignedTo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError("Task title is required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const task = await createTask(projectId, {
        title: trimmedTitle,
        description: description.trim(),
        priority,
        assignedTo: assignedTo || null,
      });

      onCreated(task);
      onClose();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to create task.");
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
    <div
      className="modal-overlay task-modal-overlay"
      onMouseDown={handleOverlayClick}
    >
      <form className="modal task-modal" onSubmit={handleSubmit}>
        {/* Modal Header */}
        <div className="task-modal-header">
          <div>
            <span className="modal-eyebrow">PROJECT MANAGEMENT</span>
            <h2>Create a new task</h2>
            <p>Add a task and assign it to your team.</p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="task-modal-error" role="alert">
            <span>!</span>
            {error}
          </div>
        )}

        {/* Task Title */}
        <div className="task-form-group">
          <label htmlFor="task-title">
            Task title <span>*</span>
          </label>

          <input
            id="task-title"
            type="text"
            placeholder="e.g. Implement user authentication"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            required
            disabled={loading}
            autoFocus
          />

          <small>{title.length}/100 characters</small>
        </div>

        {/* Description */}
        <div className="task-form-group">
          <label htmlFor="task-description">Description</label>

          <textarea
            id="task-description"
            placeholder="Describe what needs to be done..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            rows={4}
            disabled={loading}
          />

          <small>{description.length}/500 characters</small>
        </div>

        {/* Priority and Assignee */}
        <div className="task-form-row">
          <div className="task-form-group">
            <label htmlFor="task-priority">Priority</label>

            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              disabled={loading}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div className="task-form-group">
            <label htmlFor="task-assignee">Assign to</label>

            <select
              id="task-assignee"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              disabled={loading}
            >
              <option value="">Unassigned</option>

              {members.map((member) => {
                const user = member.user;

                if (!user?._id) return null;

                return (
                  <option key={user._id} value={user._id}>
                    {user.name}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="task-modal-footer">
          <button
            type="button"
            className="task-cancel-button"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="task-submit-button"
            disabled={loading || !title.trim()}
          >
            {loading ? (
              <>
                <span className="button-spinner" />
                Creating...
              </>
            ) : (
              <>+ Create Task</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateTaskModal;
