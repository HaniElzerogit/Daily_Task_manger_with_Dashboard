import { useState } from "react";
import type { Task, Priority } from "../../data/helpers";
import { formatMinutes, formatDate } from "../../data/helpers";
import { StatusBadge, PriorityBadge } from "../ui/Badge";
import Card from "../ui/Card";
import Input from "../ui/Input";
import EmptyState from "../shared/EmptyState";
import { useToast } from "../ui/Toast";

interface Props {
  tasks: Task[];
  onTaskUpdate: (updated: Task) => void;
  onViewDetail: (task: Task) => void;
}

const priorityOrder: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export default function AvailableTasks({
  tasks,
  onTaskUpdate,
  onViewDetail,
}: Props) {
  const { showToast } = useToast();
  const [search, setSearch] = useState("");

  const available = tasks
    .filter((t) => t.status === "available")
    .filter(
      (t) =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  // Quick-take flow removed; employees should open task detail to start work.

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#0E2A3D" }}>
          Available Tasks
        </h1>
        <p style={{ fontSize: 13, color: "#9AABB8", marginTop: 2 }}>
          {available.length} tasks ready to be picked up
        </p>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Input
          placeholder="Search by title or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          prefix={
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="6" cy="6" r="4.5" />
              <path d="M10 10l2.5 2.5" />
            </svg>
          }
        />
      </div>

      {available.length === 0 ? (
        <EmptyState
          icon="🎉"
          title="All caught up!"
          description="There are no available tasks right now. Check back later."
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {available.map((task) => (
            <Card key={task.id} hoverable onClick={() => onViewDetail(task)}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 8,
                }}
              >
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                  <span
                    style={{
                      fontSize: 11.5,
                      color: "#9AABB8",
                      background: "#F7F9FB",
                      border: "1px solid #E2E8EF",
                      borderRadius: 5,
                      padding: "1px 7px",
                    }}
                  >
                    {task.category}
                  </span>
                </div>
              </div>

              <h3
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#0E2A3D",
                  marginBottom: 6,
                }}
              >
                {task.title}
              </h3>
              <p
                style={{
                  fontSize: 13,
                  color: "#9AABB8",
                  lineHeight: 1.5,
                  marginBottom: 14,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {task.description}
              </p>

              <div
                style={{
                  display: "flex",
                  gap: 20,
                  flexWrap: "wrap",
                  paddingTop: 12,
                  borderTop: "1px solid #F0F4F8",
                  color: "#9AABB8",
                }}
              >
                <div style={{ fontSize: 13 }}>
                  <strong style={{ color: "#0E2A3D" }}>
                    {formatMinutes(task.estimatedMinutes)}
                  </strong>{" "}
                  estimated
                </div>
                <div style={{ fontSize: 13 }}>
                  <strong style={{ color: "#0E2A3D" }}>
                    {formatDate(task.dueDate)}
                  </strong>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Quick-take modal removed */}
    </div>
  );
}
