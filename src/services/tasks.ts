import { Task, Priority, TaskStatus } from "@/types";
import { apiFetch } from "./api";

/** Get tasks for a project (RBAC enforced on backend) */
export async function getTasksByProject(projectId: string): Promise<Task[]> {
  try {
    const data = await apiFetch<{ tasks: Task[] }>(`/projects/${projectId}/tasks`);
    return data.tasks;
  } catch {
    return [];
  }
}

export async function getTaskById(taskId: string): Promise<Task | null> {
  // Fetch all tasks isn't ideal; this is kept for compatibility
  // In practice, tasks are always fetched by project
  return null;
}

export async function createTask(
  projectId: string,
  title: string,
  description: string,
  priority: Priority,
  status: TaskStatus,
  assignedTo: string,
  dueDate: string
): Promise<Task | null> {
  try {
    const data = await apiFetch<{ task: Task }>(`/projects/${projectId}/tasks`, {
      method: "POST",
      body: JSON.stringify({ title, description, priority, status, assignedTo, dueDate }),
    });
    return data.task;
  } catch {
    return null;
  }
}

export async function updateTask(
  taskId: string,
  updates: Partial<Omit<Task, "id" | "projectId" | "createdAt">>
): Promise<Task | null> {
  try {
    const data = await apiFetch<{ task: Task }>(`/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    return data.task;
  } catch {
    return null;
  }
}

export async function deleteTask(taskId: string): Promise<boolean> {
  try {
    await apiFetch(`/tasks/${taskId}`, { method: "DELETE" });
    return true;
  } catch {
    return false;
  }
}
