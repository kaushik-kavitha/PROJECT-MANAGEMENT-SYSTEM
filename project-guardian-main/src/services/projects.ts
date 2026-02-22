import { Project } from "@/types";
import { apiFetch } from "./api";

/** Get projects visible to current user (RBAC enforced on backend) */
export async function getProjects(): Promise<Project[]> {
  try {
    const data = await apiFetch<{ projects: Project[] }>("/projects");
    return data.projects;
  } catch {
    return [];
  }
}

export async function getProjectById(id: string): Promise<Project | null> {
  try {
    const data = await apiFetch<{ project: Project }>(`/projects/${id}`);
    return data.project;
  } catch {
    return null;
  }
}

export async function createProject(
  title: string,
  description: string,
  members: string[]
): Promise<Project | null> {
  try {
    const data = await apiFetch<{ project: Project }>("/projects", {
      method: "POST",
      body: JSON.stringify({ title, description, members }),
    });
    return data.project;
  } catch {
    return null;
  }
}

export async function updateProject(
  id: string,
  updates: Partial<Pick<Project, "title" | "description" | "assignedMembers">>
): Promise<Project | null> {
  try {
    const data = await apiFetch<{ project: Project }>(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    return data.project;
  } catch {
    return null;
  }
}

export async function deleteProject(id: string): Promise<boolean> {
  try {
    await apiFetch(`/projects/${id}`, { method: "DELETE" });
    return true;
  } catch {
    return false;
  }
}
