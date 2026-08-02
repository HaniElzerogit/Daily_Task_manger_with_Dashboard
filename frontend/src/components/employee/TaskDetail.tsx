import type { Task } from "../../data/helpers";
import {
  formatMinutes,
  getElapsedMinutes,
  formatDate,
  formatDateTime,
} from "../../data/helpers";
import { StatusBadge, PriorityBadge } from "../ui/Badge";
import Card from "../ui/Card";
import Button from "../ui/Button";
import { useToast } from "../ui/Toast";

const CURRENT_USER = "u2";
const CURRENT_NAME = "James Okonkwo";

interface Props {
  task: Task;
  onBack: () => void;
  onTaskUpdate: (t: Task) => void;
}

export default function TaskDetail({ task, onBack, onTaskUpdate }: Props) {
  const { showToast } = useToast();
  const elapsed = getElapsedMinutes(task.startedAt, task.completedAt);
  const isOwner = task.assignedTo === CURRENT_USER;

  function handleTake() {
    const now = new Date().toISOString();
    onTaskUpdate({
      ...task,
      status: "in-progress",
      assignedTo: CURRENT_USER,
      assignedAt: now,
      startedAt: now,
      logs: [
        ...task.logs,
        {
          userId: CURRENT_USER,
          userName: CURRENT_NAME,
          action: "Took task",
          timestamp: now,
        },
        {
          userId: CURRENT_USER,
          userName: CURRENT_NAME,
          action: "Started task",
          timestamp: now,
        },
      ],
    });
    showToast("Task started! Timer is running.", "success");
  }

  function handleComplete() {
    const now = new Date().toISOString();
    onTaskUpdate({
      ...task,
      status: "completed",
      completedAt: now,
      logs: [
        ...task.logs,
        {
          userId: CURRENT_USER,
          userName: CURRENT_NAME,
          action: "Completed task",
          timestamp: now,
        },
      ],
    });
    showToast("Task marked as complete!", "success");
  }

  return (
    <div>
      <button
        onClick={onBack}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "#9AABB8",
          fontSize: 13.5,
          padding: 0,
          fontFamily: "inherit",
          marginBottom: 20,
        }}
      >
        ← Back
      </button>

      <div style={{ marginBottom: 20 }}>
        <div
          style={{
            display: "flex",
            gap: 6,
            flexWrap: "wrap",
            marginBottom: 10,
          }}
        >
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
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
        <h1
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: "#0E2A3D",
            lineHeight: 1.3,
          }}
        >
          {task.title}
        </h1>
      </div>

      {/* Action button */}
      {task.status === "available" && (
        <button
          onClick={handleTake}
          style={{
            width: "100%",
            background: "#0E2A3D",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            padding: "14px",
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
            marginBottom: 20,
            fontFamily: "inherit",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#2AA6E8")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "#0E2A3D")}
        >
          ▶ Start This Task
        </button>
      )}
      {task.status === "in-progress" && isOwner && (
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <div
            style={{
              flex: 1,
              background: "#FEF3C7",
              border: "1px solid #FDE68A",
              borderRadius: 10,
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ fontSize: 18 }}>⏱</span>
            <div>
              <p style={{ fontSize: 12, color: "#92400E", marginBottom: 2 }}>
                Time elapsed
              </p>
              <p style={{ fontSize: 18, fontWeight: 700, color: "#B45309" }}>
                {formatMinutes(elapsed)}
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            onClick={handleComplete}
            style={{ padding: "0 20px" }}
          >
            ✓ Mark Complete
          </Button>
        </div>
      )}
      {task.status === "completed" && isOwner && (
        <div
          style={{
            background: "#F0FDF4",
            border: "1px solid #BBF7D0",
            borderRadius: 10,
            padding: "14px 16px",
            marginBottom: 20,
            display: "flex",
            gap: 10,
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 22 }}>🎉</span>
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#166534" }}>
              Completed in {formatMinutes(elapsed)}
            </p>
            <p style={{ fontSize: 12.5, color: "#16A34A" }}>
              {task.estimatedMinutes > 0 && elapsed <= task.estimatedMinutes
                ? "Under estimated time — excellent!"
                : "Task done!"}
            </p>
          </div>
        </div>
      )}

      {/* Description */}
      <Card style={{ marginBottom: 16 }}>
        <h3
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: "#9AABB8",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: 10,
          }}
        >
          Description
        </h3>
        <p style={{ fontSize: 14, color: "#0E2A3D", lineHeight: 1.7 }}>
          {task.description || "No description provided."}
        </p>
      </Card>

      {/* Details */}
      <Card style={{ marginBottom: 16 }}>
        <h3
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: "#9AABB8",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: 14,
          }}
        >
          Details
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px 0",
          }}
        >
          {[
            { label: "Due Date", value: formatDate(task.dueDate) },
            { label: "Estimated", value: formatMinutes(task.estimatedMinutes) },
            { label: "Category", value: task.category },
            {
              label: "Time Spent",
              value: task.startedAt ? formatMinutes(elapsed) : "—",
            },
          ].map((row) => (
            <div key={row.label}>
              <p
                style={{
                  fontSize: 11,
                  color: "#9AABB8",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: 3,
                }}
              >
                {row.label}
              </p>
              <p style={{ fontSize: 13.5, fontWeight: 500, color: "#0E2A3D" }}>
                {row.value}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Activity */}
      {task.logs.length > 0 && (
        <Card>
          <h3
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#9AABB8",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: 14,
            }}
          >
            Activity
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {task.logs.map((log, i) => (
              <div
                key={i}
                style={{ display: "flex", gap: 10, alignItems: "flex-start" }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#2AA6E8",
                    marginTop: 5,
                    flexShrink: 0,
                  }}
                />
                <div>
                  <p style={{ fontSize: 13, color: "#0E2A3D" }}>
                    <b>{log.userName}</b> — {log.action}
                  </p>
                  <p style={{ fontSize: 11.5, color: "#9AABB8", marginTop: 2 }}>
                    {formatDateTime(log.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
