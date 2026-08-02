import { useState, useEffect } from "react";
import { formatDateTime } from "../../data/helpers";
import { StatCard } from "../ui/Card";
import { StatusBadge, PriorityBadge } from "../ui/Badge";

export default function AdminOverview({
  onViewTasks,
}: {
  onViewTasks: () => void;
}) {
  const [allTasks, setAllTasks] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all system metrics synchronously from live MongoDB database endpoints
  useEffect(() => {
    async function loadLiveAdminData() {
      try {
        setLoading(true);
        const token = localStorage.getItem("access_token");

        // Fire parallel asynchronous HTTP requests to secure backend collections
        const [tasksRes, usersRes, logsRes] = await Promise.all([
          fetch("http://localhost:3000/tasks", {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
          fetch("http://localhost:3000/users", {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
          fetch("http://localhost:3000/notifications/system-all", {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
        ]);

        if (tasksRes.ok && usersRes.ok) {
          const tasksData = await tasksRes.json();
          const usersData = await usersRes.json();
          if (Array.isArray(tasksData)) setAllTasks(tasksData);
          if (Array.isArray(usersData)) setAllUsers(usersData);
        }

        // Dynamically process system notifications into the global Activity Feed module
        if (logsRes.ok) {
          const logsData = await logsRes.json();
          if (Array.isArray(logsData)) {
            const mappedActivities = logsData.map((notif: any) => ({
              userName: notif.message.includes("New task")
                ? "Admin"
                : "Employee",
              action: notif.message,
              taskTitle: "",
              timestamp: notif.created_at || new Date(),
            }));
            setRecentActivity(mappedActivities.slice(0, 6));
          }
        }
      } catch (err) {
        console.error(
          "Failed to establish secure connection to MongoDB collections",
          err,
        );
      } finally {
        setLoading(false);
      }
    }
    loadLiveAdminData();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "60px 0", color: "#9AABB8" }}>
        <p style={{ fontSize: 13.5 }}>
          Synchronizing operational database metrics...
        </p>
      </div>
    );
  }

  // Live client-side computation derived from stable database state
  const total = allTasks.length;
  const inProgress = allTasks.filter(
    (t) => t.status === "in-progress" || t.status === "in_progress",
  ).length;
  const completed = allTasks.filter((t) => t.status === "completed").length;
  const available = allTasks.filter(
    (t) => t.status === "available" || t.status === "assigned",
  ).length;
  const urgent = allTasks.filter((t) => t.priority === "urgent").length;

  // Isolate dynamic employee accounts cleanly for efficiency calculations 💡
  const activeEmployees = allUsers.filter(
    (u) => u.role === "employee" || !u.role || u.role === "user",
  );
  const employees = activeEmployees.length;

  // Calculate aggregate total duration for achieved database milestones
  const totalMinutesInvested = allTasks.reduce((acc, t) => {
    const mins = t.estimated_minutes || t.estimatedMinutes || 0;
    return t.status === "completed" ? acc + mins : acc;
  }, 0);

  // Sort and isolate the top 5 most recent task document additions
  const recentTasks = [...allTasks]
    .sort(
      (a, b) =>
        new Date(b.created_at || b.createdAt || 0).getTime() -
        new Date(a.created_at || a.createdAt || 0).getTime(),
    )
    .slice(0, 5);

  const formattedToday = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0E2A3D" }}>
          Overview
        </h1>
        <p style={{ fontSize: 13.5, color: "#9AABB8", marginTop: 2 }}>
          {formattedToday}
        </p>
      </div>

      {/* Stat Cards Layout Grid Summary */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginBottom: 32,
        }}
      >
        <StatCard
          label="Total Tasks"
          value={total}
          icon={<TaskIcon />}
          sub="All time in Mongo"
          trend={{ value: "Live sync", up: true }}
        />
        <StatCard
          label="In Progress"
          value={inProgress}
          icon={<ClockIcon />}
          iconBg="#FEF3C7"
          iconColor="#F59E0B"
        />
        <StatCard
          label="Completed"
          value={completed}
          icon={<CheckIcon />}
          iconBg="#DCFCE7"
          iconColor="#22C55E"
          trend={{ value: "Updated", up: true }}
        />
        <StatCard
          label="Available"
          value={available}
          icon={<ListIcon />}
          iconBg="#EDE9FE"
          iconColor="#7C3AED"
        />
        <StatCard
          label="Urgent"
          value={urgent}
          icon={<AlertIcon />}
          iconBg="#FEE2E2"
          iconColor="#EF4444"
        />
        <StatCard
          label="Active Employees"
          value={employees}
          icon={<PeopleIcon />}
          iconBg="#F0FDF4"
          iconColor="#22C55E"
          sub="Registered team"
        />
      </div>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}
      >
       
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            border: "1px solid #E2E8EF",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid #E2E8EF",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "#0E2A3D" }}>
              Recent Tasks
            </h2>
            <button
              onClick={onViewTasks}
              style={{
                fontSize: 12.5,
                color: "#2AA6E8",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontFamily: "inherit",
                fontWeight: 500,
              }}
            >
              View all →
            </button>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F7F9FB" }}>
                {["Task", "Priority", "Status", "Category"].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "10px 16px",
                      textAlign: "left",
                      fontSize: 11.5,
                      color: "#9AABB8",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      padding: 20,
                      fontSize: 13,
                      color: "#9AABB8",
                      textAlign: "center",
                    }}
                  >
                    No recent tasks found in MongoDB
                  </td>
                </tr>
              ) : (
                recentTasks.map((t: any, i: number) => (
                  <tr
                    key={t._id || t.id}
                    style={{ borderTop: i > 0 ? "1px solid #F0F4F8" : "none" }}
                  >
                    <td style={{ padding: "12px 16px" }}>
                      <p
                        style={{
                          fontSize: 13.5,
                          fontWeight: 500,
                          color: "#0E2A3D",
                          marginBottom: 2,
                        }}
                      >
                        {t.title}
                      </p>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <StatusBadge
                        status={
                          t.status === "assigned" || t.status === "in_progress"
                            ? "in-progress"
                            : t.status
                        }
                      />
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 12.5,
                        color: "#5A7184",
                      }}
                    >
                      {t.category || "General"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
       
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            border: "1px solid #E2E8EF",
            overflow: "hidden",
          }}
        >
          <div
            style={{ padding: "16px 20px", borderBottom: "1px solid #E2E8EF" }}
          >
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "#0E2A3D" }}>
              Activity Feed
            </h2>
          </div>
          <div style={{ padding: "8px 0" }}>
            {recentActivity.length === 0 ? (
              <p
                style={{
                  padding: 20,
                  fontSize: 13,
                  color: "#9AABB8",
                  textAlign: "center",
                }}
              >
                No recent activity logged
              </p>
            ) : (
              recentActivity.map((item: any, i: number) => {
                const name = item.userName || "User";
                const initials = name
                  .split(" ")
                  .map((n: string) => n)
                  .join("")
                  .toUpperCase()
                  .slice(0, 2);

                return (
                  <div
                    key={i}
                    style={{
                      padding: "10px 20px",
                      display: "flex",
                      gap: 12,
                      alignItems: "flex-start",
                      borderBottom:
                        i < recentActivity.length - 1
                          ? "1px solid #F7F9FB"
                          : "none",
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "#E8F5FD",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#2AA6E8",
                        flexShrink: 0,
                      }}
                    >
                      {initials}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p
                        style={{
                          fontSize: 12.5,
                          color: "#0E2A3D",
                          lineHeight: 1.4,
                        }}
                      >
                        <b style={{ fontWeight: 600 }}>{name}</b>{" "}
                        {String(item.action)}
                      </p>
                      <p
                        style={{ fontSize: 11, color: "#9AABB8", marginTop: 2 }}
                      >
                        {formatDateTime(item.timestamp || new Date())}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

   
      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          border: "1px solid #E2E8EF",
          overflow: "hidden",
          marginTop: 12,
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid #E2E8EF",
            background: "#F7F9FB",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#0E2A3D" }}>
              Employee Productivity & Total Minutes
            </h3>
            <p style={{ fontSize: 11.5, color: "#9AABB8", marginTop: 2 }}></p>
          </div>
          <div
            style={{
              background: "#E8F5E9",
              padding: "4px 10px",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 600,
              color: "#2E7D32",
            }}
          >
            Total Productive Time: {totalMinutesInvested} mins
          </div>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr
              style={{
                background: "#FAFBFD",
                borderBottom: "1px solid #E2E8EF",
              }}
            >
              {[
                "Employee Name",
                "Assigned Milestones",
                "Completed Tasks",
                "Productivity Status",
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "12px 20px",
                    textAlign: "left",
                    fontSize: 11.5,
                    color: "#9AABB8",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activeEmployees.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    padding: 24,
                    textAlign: "center",
                    color: "#9AABB8",
                    fontSize: 13,
                  }}
                >
                  No active employee documents found in MongoDB context.
                </td>
              </tr>
            ) : (
              activeEmployees.map((emp: any, idx: number) => {
                const empTasks = allTasks.filter((t) => {
                  const idRaw =
                    t.assigned_to?._id || t.assigned_to || t.assignedTo;
                  return String(idRaw) === String(emp._id || emp.id);
                });
                const empCompleted = empTasks.filter(
                  (t) => t.status === "completed",
                ).length;
                const displayName =
                  emp.full_name || emp.name || "Operations User";

                return (
                  <tr
                    key={emp._id || emp.id || idx}
                    style={{
                      borderTop: idx > 0 ? "1px solid #F0F4F8" : "none",
                    }}
                  >
                    <td
                      style={{
                        padding: "14px 20px",
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: "#0E2A3D",
                      }}
                    >
                      {displayName}
                    </td>
                    <td
                      style={{
                        padding: "14px 20px",
                        fontSize: 13.5,
                        color: "#5A7184",
                      }}
                    >
                      {empTasks.length} tasks allocated
                    </td>
                    <td
                      style={{
                        padding: "14px 20px",
                        fontSize: 13.5,
                        color: "#22C55E",
                        fontWeight: 500,
                      }}
                    >
                      {empCompleted} finished
                    </td>
                    <td style={{ padding: "14px 20px" }}>
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 600,
                          background: empCompleted >= 2 ? "#E8F5E9" : "#FFF3E0",
                          color: empCompleted >= 2 ? "#2E7D32" : "#E65100",
                        }}
                      >
                        {empCompleted >= 2 ? "HIGH EFFICIENCY" : "STANDBY MODE"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Global SVG Icons Implementation Component Objects
const TaskIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <rect x="2" y="2" width="14" height="14" rx="3" />
    <path d="M6 9l2 2 4-4" />
  </svg>
);
const ClockIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <circle cx="9" cy="9" r="7" />
    <path d="M9 5v4l2.5 2.5" />
  </svg>
);
const CheckIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <path d="M3 9l4 4L15 5" />
  </svg>
);
const ListIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <path d="M6 5h9M6 9h9M6 13h9M3 5h.01M3 9h.01M3 13h.01" />
  </svg>
);
const AlertIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <path d="M9 3L16 14H2L9 3z" />
    <path d="M9 8v3M9 12.5v.5" />
  </svg>
);
const PeopleIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <circle cx="7" cy="6" r="3" />
    <path d="M2 15c0-3 2.2-5 5-5s5 2 5 5" />
    <path d="M12 4a3 3 0 010 4" />
    <path d="M16 15c0-2.5-1.5-4-3-4.5" />
  </svg>
);
