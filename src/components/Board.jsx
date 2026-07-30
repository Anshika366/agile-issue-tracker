import React, { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, useActionData, useLoaderData } from "react-router-dom";
import { mockApi } from "../api/mockApi";
import { Column } from "./Column";
import { EditModal } from "./EditModal";

const COLUMNS = ["To Do", "In Progress", "Done"];

export function Board() {
  const queryClient = useQueryClient();
  const actionData = useActionData();
  const initialTickets = useLoaderData();

  const [activeTab, setActiveTab] = useState("board");
  const [editingTicket, setEditingTicket] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const {
    data: tickets = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["tickets"],
    queryFn: mockApi.getTickets,
    initialData: initialTickets,
  });

  const updateMutation = useMutation({
    mutationFn: mockApi.updateTicket,
    onMutate: async (updatedTicket) => {
      await queryClient.cancelQueries({ queryKey: ["tickets"] });
      const previousTickets = queryClient.getQueryData(["tickets"]);

      queryClient.setQueryData(["tickets"], (old = []) =>
        old.map((t) =>
          t.id === updatedTicket.id ? { ...t, ...updatedTicket } : t,
        ),
      );

      return { previousTickets };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(["tickets"], context.previousTickets);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: mockApi.deleteTicket,
    onMutate: async (deletedId) => {
      await queryClient.cancelQueries({ queryKey: ["tickets"] });
      const previousTickets = queryClient.getQueryData(["tickets"]);

      queryClient.setQueryData(["tickets"], (old = []) =>
        old.filter((t) => t.id !== deletedId),
      );

      return { previousTickets };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(["tickets"], context.previousTickets);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchesSearch =
        !searchTerm.trim() ||
        t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.description &&
          t.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (t.assignee &&
          t.assignee.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesPriority =
        priorityFilter === "ALL" ||
        t.priority?.toUpperCase() === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [tickets, searchTerm, priorityFilter]);

  const groupedTickets = useMemo(() => {
    return {
      "To Do": filteredTickets.filter((t) => t.status === "To Do"),
      "In Progress": filteredTickets.filter((t) => t.status === "In Progress"),
      Done: filteredTickets.filter((t) => t.status === "Done"),
    };
  }, [filteredTickets]);

  const stats = useMemo(() => {
    return {
      total: tickets.length,
      todo: tickets.filter((t) => t.status === "To Do").length,
      progress: tickets.filter((t) => t.status === "In Progress").length,
      completed: tickets.filter((t) => t.status === "Done").length,
    };
  }, [tickets]);

  const handleEditOpen = useCallback((ticket) => {
    setEditingTicket(ticket);
  }, []);

  const handleEditSave = useCallback(
    (updatedTicket) => {
      updateMutation.mutate(updatedTicket);
      setEditingTicket(null);
    },
    [updateMutation],
  );

  const handleDelete = useCallback(
    (id) => {
      if (window.confirm("Are you sure you want to delete this issue?")) {
        deleteMutation.mutate(id);
      }
    },
    [deleteMutation],
  );

  const handleStatusChange = useCallback(
    (ticket, newStatus) => {
      updateMutation.mutate({ ...ticket, status: newStatus });
    },
    [updateMutation],
  );

  if (isLoading) {
    return (
      <div className="layout-shell">
        <div className="main-content">
          <div className="skeleton-header"></div>
          <div className="board-grid">
            {COLUMNS.map((col) => (
              <div className="column" key={col}>
                <div className="skeleton-card"></div>
                <div className="skeleton-card"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="layout-shell">
        <div className="main-content">
          <div className="error-state-box">
            <h3>Failed to load tickets</h3>
            <button className="btn btn-primary" onClick={() => refetch()}>
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="layout-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand-logo">
          <div className="logo-icon">IF</div>
          <div>
            <h3>IssueFlow</h3>
            <p>Issue Tracker</p>
          </div>
        </div>
        <nav className="nav-menu">
          <button
            type="button"
            className={`nav-item ${activeTab === "board" ? "active" : ""}`}
            onClick={() => setActiveTab("board")}
          >
            📊 Board
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === "tickets" ? "active" : ""}`}
            onClick={() => setActiveTab("tickets")}
          >
            📑 Tickets
          </button>
        </nav>
      </aside>

      {/* Main Area */}
      <main className="main-content">
        <header className="top-bar">
          <div>
            <h2>
              {activeTab === "board" ? "Project Board" : "All Tickets List"}
            </h2>
            <p className="subtitle">
              {activeTab === "board"
                ? "Track and manage your team's workflow."
                : "View and manage all tickets in structured list view."}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-create"
            onClick={() => setShowCreateModal(true)}
          >
            + Create Ticket
          </button>
        </header>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon gray">📊</div>
            <div>
              <p className="stat-title">Total Tickets</p>
              <h3 className="stat-value">{stats.total}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue">📋</div>
            <div>
              <p className="stat-title">To Do</p>
              <h3 className="stat-value">{stats.todo}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">⚙️</div>
            <div>
              <p className="stat-title">In Progress</p>
              <h3 className="stat-value">{stats.progress}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">✅</div>
            <div>
              <p className="stat-title">Completed</p>
              <h3 className="stat-value">{stats.completed}</h3>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="control-bar">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search by title, description or assignee..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <select
              className="filter-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="ALL">All Priorities</option>
              <option value="LOW">Low Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="HIGH">High Priority</option>
            </select>
          </div>
        </div>

        {/* Dynamic Tab Content */}
        {activeTab === "board" ? (
          <div className="board-grid">
            {COLUMNS.map((colTitle) => (
              <Column
                key={colTitle}
                title={colTitle}
                tickets={groupedTickets[colTitle] || []}
                onEdit={handleEditOpen}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        ) : (
          <div className="tickets-list-view">
            <table className="tickets-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Priority</th>
                  <th>Assignee</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="ticket-id-cell">{ticket.id}</td>
                    <td
                      className="ticket-title-cell"
                      onClick={() => handleEditOpen(ticket)}
                    >
                      {ticket.title}
                    </td>
                    <td className="ticket-desc-cell">{ticket.description}</td>
                    <td>
                      <span
                        className={`priority-badge ${ticket.priority?.toLowerCase()}`}
                      >
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="assignee-cell">{ticket.assignee}</td>
                    <td>
                      <select
                        className="table-status-select"
                        value={ticket.status}
                        onChange={(e) =>
                          handleStatusChange(ticket, e.target.value)
                        }
                      >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                      </select>
                    </td>
                    <td>
                      <div className="table-actions-cell">
                        <button
                          type="button"
                          className="table-btn edit"
                          onClick={() => handleEditOpen(ticket)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="table-btn danger"
                          onClick={() => handleDelete(ticket.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowCreateModal(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Ticket</h3>
            <Form method="post" onSubmit={() => setShowCreateModal(false)}>
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  placeholder="What needs to be done?"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="status">Initial Status</label>
                <select id="status" name="status" defaultValue="To Do">
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="priority">Priority</label>
                <select id="priority" name="priority" defaultValue="MEDIUM">
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="assignee">Assignee</label>
                <input
                  id="assignee"
                  type="text"
                  name="assignee"
                  placeholder="Enter assignee name (e.g. Rahul S.)"
                  required
                />
              </div>
              <div className="modal-actions-container">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Ticket
                </button>
              </div>
            </Form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <EditModal
        ticket={editingTicket}
        isOpen={Boolean(editingTicket)}
        onClose={() => setEditingTicket(null)}
        onSave={handleEditSave}
      />
    </div>
  );
}
