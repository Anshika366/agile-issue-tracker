import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Board } from "./components/Board";
import { mockApi } from "./api/mockApi";
import { queryClient } from "./main";

export async function createTicketAction({ request }) {
  const formData = await request.formData();
  const title = formData.get("title");
  const status = formData.get("status");
  const priority = formData.get("priority");

  if (!title || !title.trim()) {
    return { error: "Title is required" };
  }

  try {
    await mockApi.createTicket({ title, status, priority });
    await queryClient.invalidateQueries({ queryKey: ["tickets"] });
    return null;
  } catch (err) {
    return { error: err.message };
  }
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Board />,
    action: createTicketAction,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
