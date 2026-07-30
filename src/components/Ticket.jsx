import React, { memo, useState } from "react";

export const Ticket = memo(function Ticket({
  ticket,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const [showMenu, setShowMenu] = useState(false);

  if (!ticket) return null;

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getPriorityDot = (priority) => {
    switch (priority?.toUpperCase()) {
      case "LOW":
        return "🟢 ";
      case "HIGH":
        return "🔴 ";
      default:
        return "🟡 ";
    }
  };

  const formatPriorityText = (priority) => {
    if (!priority) return "Medium";
    return priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-");
  };

  return (
    <div
      className={`ticket-card status-${getStatusClass(ticket.status)}`}
      onMouseLeave={() => setShowMenu(false)}
    >
      <div className="ticket-card-header">
        <h4 className="ticket-title" onClick={() => onEdit(ticket)}>
          {ticket.title}
        </h4>

        <div className="menu-container">
          <button
            type="button"
            className="three-dots-btn"
            onClick={() => setShowMenu(!showMenu)}
          >
            ⋮
          </button>
          {showMenu && (
            <div className="dropdown-menu">
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setShowMenu(false);
                  onEdit(ticket);
                }}
              >
                ✏️ Edit
              </button>
              <button
                type="button"
                className="dropdown-item danger"
                onClick={() => {
                  setShowMenu(false);
                  onDelete(ticket.id);
                }}
              >
                🗑️ Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {ticket.description && (
        <p className="ticket-description-preview">{ticket.description}</p>
      )}

      <div className="ticket-metadata-row">
        <span className="ticket-id">{ticket.id}</span>
        <span className={`priority-badge ${ticket.priority?.toLowerCase()}`}>
          {getPriorityDot(ticket.priority)}
          {formatPriorityText(ticket.priority)}
        </span>
      </div>

      <div className="ticket-footer">
        <div className="avatar-wrapper">
          <div className="avatar" title={ticket.assignee}>
            {getInitials(ticket.assignee)}
          </div>
          <span className="assignee-name">{ticket.assignee}</span>
        </div>

        <select
          className="ticket-status-select"
          value={ticket.status}
          onChange={(e) => onStatusChange(ticket, e.target.value)}
        >
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Done">Done</option>
        </select>
      </div>
    </div>
  );
});
