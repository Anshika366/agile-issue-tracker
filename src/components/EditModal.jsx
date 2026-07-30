import React, { useEffect, useRef, useState } from "react";

export function EditModal({ ticket, isOpen, onClose, onSave }) {
  const inputRef = useRef(null);
  const [selectedPriority, setSelectedPriority] = useState(
    ticket?.priority || "MEDIUM",
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedPriority(ticket?.priority || "MEDIUM");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, ticket]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !ticket) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    onSave({
      ...ticket,
      title: formData.get("title"),
      description: formData.get("description"),
      assignee: formData.get("assignee"),
      priority: selectedPriority,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <h3 id="modal-title">Edit Issue ({ticket.id})</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Issue Title</label>
            <input
              ref={inputRef}
              id="title"
              name="title"
              defaultValue={ticket.title}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              className="form-textarea"
              rows={4}
              defaultValue={ticket.description || ""}
            />
          </div>

          <div className="form-group">
            <label htmlFor="assignee">Assignee</label>
            <input
              id="assignee"
              name="assignee"
              type="text"
              defaultValue={ticket.assignee || ""}
              placeholder="Enter assignee name"
            />
          </div>

          <div className="form-group">
            <label>Priority</label>
            <div className="priority-select-group">
              {["LOW", "MEDIUM", "HIGH"].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`priority-select-btn ${p.toLowerCase()} ${selectedPriority === p ? "active" : ""}`}
                  onClick={() => setSelectedPriority(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-actions-container">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
