import { useState } from "react";
import {
  addProjectMember,
  removeProjectMember,
} from "../services/projectService";

const ProjectMembersModal = ({ project, onClose, onMembersChange }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const members = project.members || [];

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter an email address.");
      return;
    }

    try {
      setLoading(true);

      const result = await addProjectMember(project._id, email.trim());

      onMembersChange(result.project.members);
      setEmail("");
      setSuccess(result.message || "Member added successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add member.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (userId, memberName) => {
    const confirmed = window.confirm(`Remove ${memberName} from this project?`);

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setRemovingId(userId);

      await removeProjectMember(project._id, userId);

      onMembersChange(
        members.filter(
          (member) =>
            String(member.user?._id || member.user) !== String(userId),
        ),
      );

      setSuccess(`${memberName} was removed from the project.`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to remove member.");
    } finally {
      setRemovingId("");
    }
  };

  return (
    <div className="members-modal-overlay" onMouseDown={onClose}>
      <section
        className="members-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="members-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="members-modal-header">
          <div>
            <span className="members-modal-eyebrow">PROJECT TEAM</span>
            <h2 id="members-modal-title">Manage members</h2>
            <p>Add people to collaborate on this project.</p>
          </div>

          <button
            type="button"
            className="members-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form className="members-invite-form" onSubmit={handleAddMember}>
          <label htmlFor="member-email">Add an existing user</label>

          <div className="members-invite-input">
            <input
              id="member-email"
              type="email"
              placeholder="Enter member's email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add member"}
            </button>
          </div>

          <small>The user must already have a CollabFlow account.</small>
        </form>

        {error && <div className="members-message error">{error}</div>}
        {success && <div className="members-message success">{success}</div>}

        <div className="members-list-section">
          <div className="members-list-heading">
            <h3>Project members</h3>
            <span>{members.length} members</span>
          </div>

          <div className="members-list">
            {members.map((member) => {
              const person = member.user;
              const memberId = person?._id || person;
              const name = person?.name || "Unknown user";
              const memberEmail = person?.email || "";

              const isOwner =
                String(project.owner?._id || project.owner) ===
                String(memberId);

              const initials = name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div className="project-member-row" key={memberId}>
                  <div className="project-member-avatar">{initials}</div>

                  <div className="project-member-details">
                    <strong>{name}</strong>
                    <span>{memberEmail}</span>
                  </div>

                  {isOwner ? (
                    <span className="member-role owner-role">Owner</span>
                  ) : (
                    <button
                      type="button"
                      className="member-remove-button"
                      disabled={removingId === String(memberId)}
                      onClick={() => handleRemoveMember(String(memberId), name)}
                    >
                      {removingId === String(memberId)
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  )}
                </div>
              );
            })}

            {members.length === 0 && (
              <p className="members-empty">No members found.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProjectMembersModal;
