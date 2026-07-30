let tickets = Array.from({ length: 100 }, (_, i) => {
  const priorities = ["LOW", "MEDIUM", "HIGH"];
  const assignees = [
    "Rahul S.",
    "Aman K.",
    "Priya M.",
    "Neha Sharma",
    "Vikas P.",
  ];
  const statuses = ["To Do", "In Progress", "Done"];

  return {
    id: `TICK-${1000 + i}`,
    title:
      i === 0
        ? "Fix Auth bug"
        : i === 1
          ? "Optimize DB query"
          : `Task #${i + 1}`,
    description: `Detailed description for task #${i + 1}`,
    status: statuses[i % 3],
    priority: priorities[i % 3],
    assignee: assignees[i % 5],
    createdAt: new Date().toISOString(),
  };
});

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
  getTickets: async () => {
    await delay(500);
    return [...tickets];
  },

  createTicket: async (data) => {
    await delay(500);
    if (Math.random() < 0.05)
      throw new Error("Server Error: Unable to create ticket");

    const newTicket = {
      id: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
      title: data.title,
      description: data.description || "",
      status: data.status || "To Do",
      priority: data.priority || "MEDIUM",
      assignee: data.assignee || "Unassigned",
      createdAt: new Date().toISOString(),
    };
    tickets.unshift(newTicket);
    return newTicket;
  },

  updateTicket: async (data) => {
    await delay(400);
    if (Math.random() < 0.05)
      throw new Error("Server Error: Unable to update ticket");

    tickets = tickets.map((t) => (t.id === data.id ? { ...t, ...data } : t));
    return data;
  },

  deleteTicket: async (id) => {
    await delay(300);
    if (Math.random() < 0.05)
      throw new Error("Server Error: Unable to delete ticket");

    tickets = tickets.filter((t) => t.id !== id);
    return id;
  },
};
