import type { TaskStatus, Priority } from "../../data/helpers";

const statusConfig: Record<
  TaskStatus,
  { label: string; bg: string; color: string; dot: string }
> = {
  available: {
    label: "Available",
    bg: "#E8F5FD",
    color: "#1A7DB5",
    dot: "#2AA6E8",
  },
  "in-progress": {
    label: "In Progress",
    bg: "#FEF3C7",
    color: "#B45309",
    dot: "#F59E0B",
  },
  completed: {
    label: "Completed",
    bg: "#DCFCE7",
    color: "#15803D",
    dot: "#22C55E",
  },
};

const priorityConfig: Record<
  Priority,
  { label: string; bg: string; color: string }
> = {
  low: { label: "Low", bg: "#F0FDF4", color: "#166534" },
  medium: { label: "Medium", bg: "#FEF3C7", color: "#92400E" },
  high: { label: "High", bg: "#FEE2E2", color: "#991B1B" },
  urgent: { label: "Urgent", bg: "#EDE9FE", color: "#5B21B6" },
};

export function StatusBadge({
  status,
}: {
  status: TaskStatus | "assigned" | "in_progress" | string;
}) {
  const normalizedStatus =
    status === "assigned" || status === "in_progress"
      ? "in-progress"
      : (status as TaskStatus);
  const cfg = statusConfig[normalizedStatus] || statusConfig["available"];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        background: cfg.bg,
        color: cfg.color,
        fontSize: 12,
        fontWeight: 500,
        padding: "3px 9px",
        borderRadius: 20,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: cfg.dot,
          flexShrink: 0,
        }}
      />
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority | string }) {
  const cfg = priorityConfig[priority as Priority] || priorityConfig["medium"];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        background: cfg.bg,
        color: cfg.color,
        fontSize: 11,
        fontWeight: 600,
        padding: "2px 8px",
        borderRadius: 4,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        whiteSpace: "nowrap",
      }}
    >
      {cfg.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: "admin" | "employee" }) {
  const isAdmin = role === "admin";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        background: isAdmin ? "#0E2A3D" : "#E8F5FD",
        color: isAdmin ? "#fff" : "#1A7DB5",
        fontSize: 11,
        fontWeight: 600,
        padding: "2px 9px",
        borderRadius: 4,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
      }}
    >
      {isAdmin ? "Admin" : "Employee"}
    </span>
  );
}
