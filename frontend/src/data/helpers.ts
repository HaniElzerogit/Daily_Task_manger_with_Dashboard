export type Role = "admin" | "employee";
export type TaskStatus = "available" | "in-progress" | "completed";
export type Priority = "low" | "medium" | "high" | "urgent";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  avatar: string;
  joinedAt: string;
  activeTasks: number;
}

export interface TaskLog {
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  category: string;
  estimatedMinutes: number;
  assignedTo: string | null;
  assignedAt: string | null;
  completedAt: string | null;
  startedAt: string | null;
  createdAt: string;
  dueDate: string;
  logs: TaskLog[];
}

export function getElapsedMinutes(
  startedAt: string | null,
  completedAt: string | null,
): number {
  if (!startedAt) return 0;
  const end = completedAt ? new Date(completedAt) : new Date();
  const start = new Date(startedAt);
  return Math.floor((end.getTime() - start.getTime()) / 60000);
}

export function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
