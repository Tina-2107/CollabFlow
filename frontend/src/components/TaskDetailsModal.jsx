import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import {
  addComment,
  deleteComment,
  getComments,
} from "../services/commentService";

const getId = (value) => value?._id || value?.id || value || null;

const TaskDetailsModal = ({ projectId, task, projectOwnerId, onClose }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const currentUserId = getId(user);
  const ownerId = getId(projectOwnerId);

  useEffect(() => {
    let cancelled = false;

    const loadComments = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getComments(projectId, task._id);
        if (cancelled) return;
        setComments(Array.isArray(data.comments) ? data.comments : []);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Unable to load comments");
          setComments([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadComments();

    return () => {
      cancelled = true;
    };
  }, [projectId, task._id]);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !submitting) {
      onClose();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    try {
      setSubmitting(true);
      setError("");
      const data = await addComment(projectId, task._id, trimmed);
      if (data.comment) {
        setComments((previous) => [...previous, data.comment]);
      }
      setContent("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    const confirmed = window.confirm("Delete this comment?");
    if (!confirmed) return;

    try {
      setError("");
      await deleteComment(projectId, task._id, commentId);
      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete comment");
    }
  };

  return (
    <div
      className="modal-overlay task-modal-overlay"
      onMouseDown={handleOverlayClick}
    >
      <div className="modal task-modal task-details-modal">
        <div className="task-modal-header">
          <div>
            <span className="modal-eyebrow">TASK DETAILS</span>
            <h2>{task.title}</h2>
            <p>{task.description || "No description provided."}</p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <div className="task-details-meta">
          <span className="task-menu-label">
            Status: {task.status?.replaceAll("_", " ")}
          </span>
          <span className="task-menu-label">
            Priority: {task.priority || "MEDIUM"}
          </span>
          <span className="task-menu-label">
            Assignee: {task.assignedTo?.name || "Unassigned"}
          </span>
        </div>

        <div className="task-details-comments">
          <div className="task-comments-heading">
            <h3>Comments</h3>
            <small>{comments.length} total</small>
          </div>

          {error && (
            <div className="task-modal-error" role="alert">
              <span>!</span>
              {error}
            </div>
          )}

          <div className="task-comment-list">
            {loading ? (
              <p>Loading comments...</p>
            ) : comments.length === 0 ? (
              <p>No comments yet. Start the discussion.</p>
            ) : (
              comments.map((comment) => {
                const authorId = getId(comment.author);
                const canDelete =
                  currentUserId &&
                  (String(authorId) === String(currentUserId) ||
                    String(ownerId) === String(currentUserId));

                return (
                  <div key={comment._id} className="task-comment-card">
                    <div className="task-comment-header">
                      <div className="task-comment-author">
                        <strong>{comment.author?.name || "User"}</strong>
                        <small>
                          {comment.createdAt
                            ? new Date(comment.createdAt).toLocaleString()
                            : ""}
                        </small>
                      </div>

                      {canDelete && (
                        <button
                          type="button"
                          className="task-delete-button"
                          onClick={() => handleDelete(comment._id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>

                    <p className="task-comment-content">{comment.content}</p>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="task-form-group">
              <label htmlFor="task-comment">Add a comment</label>
              <textarea
                id="task-comment"
                placeholder="Write a comment..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                maxLength={2000}
                disabled={submitting}
              />
              <small>{content.length}/2000 characters</small>
            </div>

            <div className="task-modal-footer">
              <button
                type="button"
                className="task-cancel-button"
                onClick={onClose}
                disabled={submitting}
              >
                Close
              </button>

              <button
                type="submit"
                className="task-submit-button"
                disabled={submitting || !content.trim()}
              >
                {submitting ? "Posting..." : "Post Comment"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsModal;
