import React, { memo } from "react";
import { Ticket } from "./Ticket";

const COLUMN_ICONS = {
  "To Do": "📝",
  "In Progress": "⚙",
  Done: "✅",
};

export const Column = memo(function Column({
  title,
  tickets,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const columnClass = title.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className={`column column-border-${columnClass}`}>
      <div className="column-header">
        <span className="column-title">
          <span className="column-icon">{COLUMN_ICONS[title] || "📌"}</span>
          {title}
        </span>
        <span className="badge-count">{tickets.length}</span>
      </div>

      <div className="column-tickets-list">
        {tickets.map((ticket) => (
          <Ticket
            key={ticket.id}
            ticket={ticket}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        ))}
      </div>
    </div>
  );
});
