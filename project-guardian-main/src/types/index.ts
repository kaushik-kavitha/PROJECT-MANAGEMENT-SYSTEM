export type Role = "admin" | "member";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface AuthToken {
  userId: string;
  email: string;
  role: Role;
  exp: number;
}

export type Priority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "done";

export interface Project {
  id: string;
  title: string;
  description: string;
  createdBy: string;
  assignedMembers: string[]; // user IDs
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  assignedTo: string; // user ID
  dueDate: string;
  createdAt: string;
}
