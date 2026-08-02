import { useState, useEffect } from "react";
import { api } from "../../data/api";
import { formatMinutes, formatDate } from "../../data/helpers";
import type { Task } from "../../data/helpers";
import { StatusBadge, PriorityBadge } from "../ui/Badge";
import Card from "../ui/Card";
import Button from "../ui/Button";
import EmptyState from "../shared/EmptyState";
import { useToast } from "../ui/Toast";

interface BackendTask {
  _id: string;
  id?: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "urgent";
  status:
    | "available"
    | "in-progress"
    | "completed"
    | "assigned"
    | "in_progress";
  category: string;
  estimated_minutes: number;
  estimatedMinutes?: number;
  dueDate?: string;
  due_date?: string;
  startedAt?: string;
  completedAt?: string;
  time_spent_minutes?: number;
  logs?: any[];
}

interface Props {
  onTaskUpdate?: (updated: any) => void;
  onViewDetail: (task: any) => void;
}

export default function MyTasks({ onViewDetail }: Props) {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<BackendTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"in-progress" | "completed">(
    "in-progress",
  );
  const [, setTick] = useState(0);


  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  async function loadMyTasks() {
    try {
      setLoading(true);
      const data = await api.getMyTasks();
   
      const normalizedData = data.map((t: any) => ({
        ...t,
        id: t._id,
        estimatedMinutes: t.estimated_minutes || t.estimatedMinutes || 60,
        estimated_minutes: t.estimated_minutes || t.estimatedMinutes || 60,
        dueDate: t.due_date || t.dueDate || new Date().toISOString(),
        due_date: t.due_date || t.dueDate || new Date().toISOString(),
      }));
      setTasks(normalizedData);
    } catch (err) {
      console.error("Failed to load live employee tasks", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMyTasks();
  }, []);

  const inProgress = tasks.filter(
    (t) =>
      t.status === "in-progress" ||
      t.status === "in_progress" ||
      t.status === "available" ||
      t.status === "assigned",
  );

  const completed = tasks.filter((t) => t.status === "completed");
  const displayed = activeTab === "in-progress" ? inProgress : completed;

  async function handleStart(task: BackendTask) {
    const nowISO = new Date().toISOString();
    try {
      await fetch(`http://localhost:3000/tasks/${task._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify({
          status: "in_progress",
          startedAt: nowISO,
        }),
      });

      setTasks((prev) =>
        prev.map((t) =>
          t._id === task._id
            ? { ...t, status: "in_progress", startedAt: nowISO }
            : t,
        ),
      );
      showToast("Task started! Timer is now running.", "info");
    } catch (err) {
      console.error("Failed to start task on backend", err);
    }
  }

  async function handleFinish(task: BackendTask) {
    const nowISO = new Date().toISOString();


    let finalMinutesSpent =
      task.estimated_minutes || task.estimatedMinutes || 60;
    if (task.startedAt) {
      const startTime = new Date(task.startedAt).getTime();
      const endTime = new Date().getTime();
      finalMinutesSpent = Math.max(
        Math.round((endTime - startTime) / 60000),
        1,
      );
    }

    try {
 
      await fetch(`http://localhost:3000/tasks/${task._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify({
          status: "completed", 
          completedAt: nowISO,
          time_spent_minutes: finalMinutesSpent,
        }),
      });

      
      setTasks((prev) =>
        prev.map((t) =>
          t._id === task._id
            ? {
                ...t,
                status: "completed",
                completedAt: nowISO,
                time_spent_minutes: finalMinutesSpent,
              }
            : t,
        ),
      );
      showToast("Task completed and permanently saved to MongoDB!", "success");
    } catch (err) {
      console.error("Failed to update task status on backend", err);

    
      setTasks((prev) =>
        prev.map((t) =>
          t._id === task._id
            ? {
                ...t,
                status: "completed",
                completedAt: nowISO,
                time_spent_minutes: finalMinutesSpent,
              }
            : t,
        ),
      );
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "40px 0", color: "#9AABB8" }}>
        <span className="inline-block animate-spin h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full mb-2"></span>
        <p style={{ fontSize: 14 }}>Loading your active tasks...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#0E2A3D" }}>
          My Tasks
        </h1>
        <p style={{ fontSize: 13, color: "#9AABB8", marginTop: 2 }}>
          {inProgress.length} in progress · {completed.length} completed
        </p>
      </div>

      {/* Tabs Layout */}
      <div
        style={{
          display: "flex",
          gap: 0,
          marginBottom: 20,
          background: "#F7F9FB",
          borderRadius: 10,
          padding: 4,
          border: "1px solid #E2E8EF",
        }}
      >
        {(["in-progress", "completed"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1,
              padding: "7px 12px",
              borderRadius: 7,
              border: "none",
              cursor: "pointer",
              background: activeTab === tab ? "#fff" : "transparent",
              color: activeTab === tab ? "#0E2A3D" : "#9AABB8",
              fontSize: 13,
              fontWeight: activeTab === tab ? 600 : 400,
              fontFamily: "inherit",
              boxShadow:
                activeTab === tab ? "0 1px 4px rgba(14,42,61,0.08)" : "none",
              transition: "all 0.15s",
            }}
          >
            {tab === "in-progress"
              ? `In Progress (${inProgress.length})`
              : `Completed (${completed.length})`}
          </button>
        ))}
      </div>

      {/* Rendering Loop */}
      {displayed.length === 0 ? (
        <EmptyState
          icon={activeTab === "in-progress" ? "⚡" : "🏆"}
          title={
            activeTab === "in-progress"
              ? "No active tasks"
              : "No completed tasks yet"
          }
          description={
            activeTab === "in-progress"
              ? "Browse available tasks and pick one to get started."
              : "Complete tasks to see them here."
          }
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {displayed.map((task) => {
            let minutesSpent = 0;
            if (task.status === "completed") {
              minutesSpent = task.time_spent_minutes ?? 0;
            } else if (task.startedAt) {
              const startLog = new Date(task.startedAt).getTime();
              const nowLog = Date.now();
              minutesSpent = Math.max(
                Math.round((nowLog - startLog) / 60000),
                0,
              );
            }

            const estMinutes =
              task.estimated_minutes || task.estimatedMinutes || 60;
            const taskDueDate =
              task.due_date || task.dueDate || new Date().toISOString();

            let efficiency: number | null = null;
            if (estMinutes > 0) {
              const actualMinutes = Math.max(minutesSpent, 1);
              if (task.status === "completed") {
                efficiency = Math.round(
                  Math.min(1, estMinutes / actualMinutes) * 100,
                );
              } else if (task.startedAt) {
                efficiency = Math.round(
                  Math.min(100, (minutesSpent / estMinutes) * 100),
                );
              }
            }

            if (efficiency !== null) {
              efficiency = Math.max(0, Math.min(efficiency, 100));
            }

            return (
              <Card key={task._id} hoverable onClick={() => onViewDetail(task)}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 10,
                  }}
                >
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <StatusBadge
                      status={
                        task.status === "assigned"
                          ? "in-progress"
                          : task.status === "in_progress"
                            ? "in-progress"
                            : task.status
                      }
                    />
                    <PriorityBadge priority={task.priority} />
                  </div>

                  {task.status === "assigned" && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStart(task);
                      }}
                    >
                      Start Work ⚡
                    </Button>
                  )}

                  {(task.status === "in-progress" ||
                    task.status === "in_progress") && (
                    <Button
                      variant="success"
                      size="sm"
                      style={{ background: "#22C55E", color: "#fff" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFinish(task);
                      }}
                    >
                      Mark Complete ✓
                    </Button>
                  )}

                  {efficiency !== null && (
                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          fontSize: 18,
                          fontWeight: 700,
                          color:
                            efficiency >= 100
                              ? "#22C55E"
                              : efficiency >= 75
                                ? "#F59E0B"
                                : "#EF4444",
                        }}
                      >
                        {efficiency}%
                      </div>
                      <div
                        style={{ fontSize: 10, color: "#9AABB8", marginTop: 1 }}
                      >
                        efficiency
                      </div>
                    </div>
                  )}
                </div>

                <h3
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: "#0E2A3D",
                    marginBottom: 6,
                    lineHeight: 1.3,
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
                  }}
                >
                  {task.description}
                </p>

                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <div>
                    <p
                      style={{
                        fontSize: 10.5,
                        color: "#9AABB8",
                        textTransform: "uppercase",
                        marginBottom: 2,
                      }}
                    >
                      Time Spent
                    </p>
                    <p
                      style={{
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: "#0E2A3D",
                      }}
                    >
                      {task.startedAt ? formatMinutes(minutesSpent) : "1m"}
                    </p>
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 10.5,
                        color: "#9AABB8",
                        textTransform: "uppercase",
                        marginBottom: 2,
                      }}
                    >
                      Estimated
                    </p>
                    <p
                      style={{
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: "#0E2A3D",
                      }}
                    >
                      {formatMinutes(estMinutes)}
                    </p>
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 10.5,
                        color: "#9AABB8",
                        textTransform: "uppercase",
                        marginBottom: 2,
                      }}
                    >
                      Due
                    </p>
                    <p
                      style={{
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: "#0E2A3D",
                      }}
                    >
                      {formatDate(taskDueDate)}
                    </p>
                  </div>
                  {task.completedAt && (
                    <div>
                      <p
                        style={{
                          fontSize: 10.5,
                          color: "#9AABB8",
                          textTransform: "uppercase",
                          marginBottom: 2,
                        }}
                      >
                        Completed
                      </p>
                      <p
                        style={{
                          fontSize: 13.5,
                          fontWeight: 600,
                          color: "#22C55E",
                        }}
                      >
                        {formatDate(task.completedAt)}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
