import { useState, useEffect } from "react";
import {
  formatDateTime,
  formatDate,
  formatMinutes,
  getElapsedMinutes,
} from "../../data/helpers";
import Button from "../ui/Button";
import { StatusBadge, PriorityBadge } from "../ui/Badge";
import Card from "../ui/Card";
import type { ReactNode } from "react";

interface Props {
  task: any;
  onBack: () => void;
  onEdit: (t: any, e: React.MouseEvent) => void;
  modal?: ReactNode;
}

export default function AdminTaskDetail({
  task,
  onBack,
  onEdit,
  modal,
}: Props) {
  const [employees, setEmployees] = useState<any[]>([]);

 
  useEffect(() => {
    async function loadLiveCrew() {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch("http://localhost:3000/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setEmployees(data);
        }
      } catch (err) {
        console.error("Failed to map user identities in details screen", err);
      }
    }
    loadLiveCrew();
  }, []);


  const taskTitle = task.title || "Operational Task";
  const taskDescription = task.description || "No core guidelines provided.";
  const taskCategory = task.category || "General";
  const taskPriority = task.priority || "medium";
  const taskStatus =
    task.status === "in_progress" ? "in-progress" : task.status || "available";

  const estimatedMins = task.estimated_minutes || task.estimatedMinutes || 60;
  const startedAtTime = task.started_at || task.startedAt || null;
  const completedAtTime = task.completed_at || task.completedAt || null;
  const dueDateLine = task.due_date || task.dueDate || new Date();
  const createdAtLine = task.created_at || task.createdAt || new Date();

  const rawAssignedId =
    task.assigned_to?._id || task.assigned_to || task.assignedTo || null;
  const liveAssignee = employees.find(
    (u) => String(u._id || u.id) === String(rawAssignedId),
  );

  const elapsed = getElapsedMinutes(startedAtTime, completedAtTime);
  const taskLogs = task.logs || [];

  return (
    <div>
      {/* Breadcrumb */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 20,
        }}
      >
        <button
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#9AABB8",
            fontSize: 13.5,
            padding: 0,
            fontFamily: "inherit",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          ← Tasks
        </button>
        <span style={{ color: "#E2E8EF", fontSize: 14 }}>/</span>
        <span
          style={{
            fontSize: 13.5,
            color: "#5A7184",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            maxWidth: 300,
          }}
        >
          {taskTitle}
        </span>
      </div>

      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 24,
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 10,
              flexWrap: "wrap",
            }}
          >
            <StatusBadge status={taskStatus} />
            <PriorityBadge priority={taskPriority} />
            <span
              style={{
                fontSize: 12,
                color: "#9AABB8",
                background: "#F7F9FB",
                border: "1px solid #E2E8EF",
                borderRadius: 6,
                padding: "2px 9px",
              }}
            >
              {taskCategory}
            </span>
          </div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#0E2A3D",
              lineHeight: 1.2,
            }}
          >
            {taskTitle}
          </h1>
        </div>
        <Button variant="outline" onClick={(e) => onEdit(task, e)}>
          Edit Task
        </Button>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}
      >
        {/* Main */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card>
            <h3
              style={{
                fontSize: 13,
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
              {taskDescription}
            </p>
          </Card>
          {/* Activity log */}
          <Card padding="0">
            <div
              style={{
                padding: "16px 20px",
                borderBottom: "1px solid #E2E8EF",
              }}
            >
              <h3 style={{ fontSize: 14, fontWeight: 600, color: "#0E2A3D" }}>
                Activity Log
              </h3>
              <p style={{ fontSize: 12, color: "#9AABB8", marginTop: 2 }}>
                Full history of who took this task and when
              </p>
            </div>
            {taskLogs.length === 0 ? (
              <div style={{ padding: "32px 20px", textAlign: "center" }}>
                <p style={{ fontSize: 14, color: "#9AABB8" }}>
                  No activity yet. This task hasn't been taken.
                </p>
              </div>
            ) : (
              <div style={{ padding: "12px 0" }}>
                {taskLogs.map((log: any, i: number) => {
                  const logUser = employees.find(
                    (u) =>
                      String(u._id || u.id) ===
                      String(log.userId || log.user_id),
                  );
                  const logName =
                    log.userName ||
                    log.user_name ||
                    logUser?.full_name ||
                    logUser?.name ||
                    "Employee";
                  const logInitials = logName
                    .split(" ")
                    .map((n: string) => n)
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);
                  const actionText = log.action || "Updated";
                  const actionColor = actionText.includes("Completed")
                    ? "#22C55E"
                    : actionText.includes("Started")
                      ? "#2AA6E8"
                      : "#F59E0B";

                  return (
                    <div
                      key={i}
                      style={{
                        padding: "10px 20px",
                        display: "flex",
                        gap: 14,
                        alignItems: "flex-start",
                        borderBottom:
                          i < taskLogs.length - 1
                            ? "1px solid #F7F9FB"
                            : "none",
                      }}
                    >
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background: "#E8F5FD",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 11,
                          fontWeight: 700,
                          color: "#2AA6E8",
                          flexShrink: 0,
                        }}
                      >
                        {logInitials || "?"}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            flexWrap: "wrap",
                          }}
                        >
                          <span
                            style={{
                              fontSize: 13.5,
                              fontWeight: 600,
                              color: "#0E2A3D",
                            }}
                          >
                            {logName}
                          </span>
                          <span
                            style={{
                              fontSize: 12.5,
                              fontWeight: 500,
                              color: actionColor,
                              background: actionColor + "15",
                              padding: "1px 7px",
                              borderRadius: 4,
                            }}
                          >
                            {actionText}
                          </span>
                        </div>
                        <p
                          style={{
                            fontSize: 12,
                            color: "#9AABB8",
                            marginTop: 2,
                          }}
                        >
                          {formatDateTime(
                            log.timestamp || log.created_at || new Date(),
                          )}
                        </p>
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: "#C8D5E0",
                          whiteSpace: "nowrap",
                          paddingTop: 4,
                        }}
                      >
                        #{i + 1}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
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
              Task Details
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { label: "Due Date", value: formatDate(dueDateLine) },
                { label: "Created", value: formatDate(createdAtLine) },
                { label: "Estimated", value: formatMinutes(estimatedMins) },
                {
                  label: "Time Spent",
                  value: startedAtTime ? formatMinutes(elapsed) : "—",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 12.5, color: "#9AABB8" }}>
                    {row.label}
                  </span>
                  <span
                    style={{ fontSize: 13, fontWeight: 500, color: "#0E2A3D" }}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </Card>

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
              Assigned To
            </h3>
            {liveAssignee ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {(() => {
                  const name =
                    liveAssignee.full_name || liveAssignee.name || "Employee";
                  const initials = name
                    .split(" ")
                    .map((n: string) => n)
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);
                  return (
                    <>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: "50%",
                          background: "#E8F5FD",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 700,
                          color: "#2AA6E8",
                          flexShrink: 0,
                        }}
                      >
                        {initials}
                      </div>
                      <div>
                        <p
                          style={{
                            fontSize: 13.5,
                            fontWeight: 600,
                            color: "#0E2A3D",
                          }}
                        >
                          {name}
                        </p>
                        <p style={{ fontSize: 12, color: "#9AABB8" }}>
                          {liveAssignee.email}
                        </p>
                        {task.assigned_at && (
                          <p
                            style={{
                              fontSize: 11.5,
                              color: "#B0BEC9",
                              marginTop: 2,
                            }}
                          >
                            Assigned {formatDateTime(task.assigned_at)}
                          </p>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : (
              <p
                style={{
                  fontSize: 13.5,
                  color: "#9AABB8",
                  fontStyle: "italic",
                }}
              >
                Not yet assigned
              </p>
            )}
          </Card>

          {completedAtTime && (
            <Card
              style={{ background: "#F0FDF4", border: "1px solid #BBF7D0" }}
            >
              <div
                style={{ display: "flex", gap: 10, alignItems: "flex-start" }}
              >
                <span style={{ fontSize: 18, flexShrink: 0, color: "#16a34a" }}>
                  ✓
                </span>
                <div>
                  <p
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#166534",
                      marginBottom: 4,
                    }}
                  >
                    Task Completed
                  </p>
                  <p style={{ fontSize: 12, color: "#16A34A" }}>
                    {formatDateTime(completedAtTime)}
                  </p>
                  <p style={{ fontSize: 12, color: "#16A34A", marginTop: 2 }}>
                    Duration: {formatMinutes(elapsed)}
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {modal}
    </div>
  );
}
