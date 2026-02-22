import { User, Role } from "@/types";
import { apiFetch, setToken, removeToken, getToken } from "./api";

// No-op: seeding is handled by the backend seed script
export function seedDefaultUsers(): void { }

export async function register(
  email: string,
  name: string,
  password: string,
  role: Role
): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const data = await apiFetch<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, name, password, role }),
    });
    setToken(data.token);
    return { success: true, user: data.user };
  } catch (error: any) {
    return { success: false, error: error.message || "Registration failed" };
  }
}

export async function login(
  email: string,
  password: string
): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const data = await apiFetch<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    return { success: true, user: data.user };
  } catch (error: any) {
    return { success: false, error: error.message || "Login failed" };
  }
}

export function logout(): void {
  removeToken();
}

export async function getCurrentUser(): Promise<User | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const data = await apiFetch<{ user: User }>("/auth/me");
    return data.user;
  } catch {
    removeToken();
    return null;
  }
}

export async function getAllUsers(): Promise<User[]> {
  try {
    const data = await apiFetch<{ users: User[] }>("/auth/users");
    return data.users;
  } catch {
    return [];
  }
}

export function isAuthenticated(): boolean {
  return getToken() !== null;
}
