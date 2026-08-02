import { useState, useEffect } from "react";
import type { Priority, TaskStatus } from "../../data/helpers";
import { api } from "../../data/api";
import { formatDate } from "../../data/helpers";
import Button from "../ui/Button";
import Modal, { ConfirmModal } from "../ui/Modal";
import { StatusBadge, PriorityBadge } from "../ui/Badge";
import { useToast } from "../ui/Toast";
import EmptyState from "../shared/EmptyState";
import AdminTaskDetail from "./AdminTaskDetail";

const CATEGORIES = [
  "Engineering",
  "Operations",
  "Marketing",
  "Product",
  "Finance",
  "HR",
  "General",
];

interface BackendTask {
  id: string;
  _id?: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus | "in_progress";
  category: string;
  estimatedMinutes: number;
  dueDate: string;
  assignedTo: any;
  logs: any[];
}

export default function AdminTasks() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<BackendTask[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<TaskStatus | "all">("all");
  const [filterPriority, setFilterPriority] = useState<Priority | "all">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BackendTask | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BackendTask | null>(null);
  const [detail, setDetail] = useState<BackendTask | null>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium" as Priority,
    category: "General",
    estimatedMinutes: "60",
    dueDate: "",
    assignedTo: "",
  });

  async function loadTasksAndUsers() {
    try {
      setLoading(true);
      const token = localStorage.getItem("access_token");

      const [tasksRes, usersRes] = await Promise.all([
        fetch("http://localhost:3000/tasks", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:3000/users", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (tasksRes.ok && usersRes.ok) {
        const tasksData = await tasksRes.json();
        const usersData = await usersRes.json();

        const normalizedTasks = tasksData.map((t: any) => {
          const rawAssignee = t.assigned_to || t.assignedTo || null;
          return {
            ...t,
            id: t._id || t.id,
            estimatedMinutes: t.estimated_minutes || t.estimatedMinutes || 60,
            dueDate: t.due_date || t.dueDate || new Date().toISOString(),
            assignedTo: rawAssignee
              ? typeof rawAssignee === "string"
                ? rawAssignee
                : rawAssignee._id || rawAssignee.id || null
              : null,
            logs: t.logs || [],
          };
        });

        setTasks(normalizedTasks);
        setEmployees(
          usersData.filter(
            (u: any) => u.role === "employee" || !u.role || u.role === "user",
          ),
        );
      }
    } catch (err) {
      console.error("Failed to fetch backend documents safely:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasksAndUsers();
  }, []);

  useEffect(() => {
    if (!editing && employees.length > 0 && !form.assignedTo) {
      setForm((current) => ({
        ...current,
        assignedTo: employees[0]._id || employees[0].id || "",
      }));
    }
  }, [employees, editing, form.assignedTo]);

  const filtered = tasks.filter((t) => {
    const matchSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.category || "").toLowerCase().includes(search.toLowerCase());
    const currentStatus = t.status === "in_progress" ? "in-progress" : t.status;
    const matchStatus =
      filterStatus === "all" || currentStatus === filterStatus;
    const matchPriority =
      filterPriority === "all" || t.priority === filterPriority;
    return matchSearch && matchStatus && matchPriority;
  });

  function openAdd() {
    setEditing(null);
    setForm({
      title: "",
      description: "",
      priority: "medium",
      category: "General",
      estimatedMinutes: "60",
      dueDate: new Date().toISOString().split("T")[0],
      assignedTo: employees[0]?._id || employees[0]?.id || "",
    });
    setModalOpen(true);
  }

  function openEdit(t: BackendTask, e: React.MouseEvent) {
    e.stopPropagation();
    setEditing(t);

    let targetEmployeeId = "";
    if (t.assignedTo) {
      targetEmployeeId =
        typeof t.assignedTo === "string"
          ? t.assignedTo
          : t.assignedTo._id || t.assignedTo.id || "";
    }

    setForm({
      title: t.title,
      description: t.description,
      priority: t.priority,
      category: t.category || "General",
      estimatedMinutes: String(t.estimatedMinutes),
      dueDate: String(t.dueDate || "").split("T")[0],
      assignedTo: targetEmployeeId,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.title.trim() || (!form.assignedTo && employees.length > 0)) {
      showToast("Task title and employee assignment are mandatory!", "error");
      return;
    }
    try {
      const token = localStorage.getItem("access_token");
      const payload = {
        title: form.title,
        description: form.description,
        priority: form.priority,
        category: form.category,
        estimated_minutes: parseInt(form.estimatedMinutes) || 60,
        assigned_to: form.assignedTo || null,
        due_date: new Date(form.dueDate).toISOString(),
      };

      if (editing) {
        await fetch(`http://localhost:3000/tasks/${editing.id}`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        showToast("Task updated in database!", "success");
      } else {
        const created = await api.createTask(payload);
        // Debug: log backend response to help trace assignment issues
        console.log("[AdminTasks] createTask response:", created);
        // If backend returns validation or different assigned field, surface it
        if (
          created &&
          created.assigned_to &&
          String(created.assigned_to) !== String(payload.assigned_to)
        ) {
          console.warn("Assigned id mismatch:", {
            sent: payload.assigned_to,
            returned: created.assigned_to,
          });
        }
        showToast("Task created and stored in MongoDB! 🚀", "success");
      }
      setModalOpen(false);
      await loadTasksAndUsers();
    } catch (err) {
      console.error(err);
      showToast("Error saving task record", "error");
    }
  }

  function openConfirmDelete(t: BackendTask, e: React.MouseEvent) {
    e.stopPropagation();
    setDeleteTarget(t);
  }

  async function processDelete() {
    if (!deleteTarget) return;
    try {
      const token = localStorage.getItem("access_token");
      await fetch(`http://localhost:3000/tasks/${deleteTarget.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast("Task permanently removed from Mongo", "info");
      setDeleteTarget(null);
      await loadTasksAndUsers();
    } catch (err) {
      showToast("Failed to delete task", "error");
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "60px 0", color: "#9AABB8" }}>
        <p style={{ fontSize: 13.5 }}>
          Synchronizing operational database tasks repo...
        </p>
      </div>
    );
  }

  if (detail) {
    const live = tasks.find((t) => t.id === detail.id) || detail;
    return (
      <AdminTaskDetail
        task={live as any}
        onBack={() => setDetail(null)}
        onEdit={(t, e) => openEdit(t as any, e as any)}
        modal={
          modalOpen ? (
            <Modal
              open={modalOpen}
              title="Edit Task"
              onClose={() => setModalOpen(false)}
              footer={
                <>
                  <Button variant="outline" onClick={() => setModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" onClick={handleSave}>
                    Save Changes
                  </Button>
                </>
              }
            >
              <TaskForm form={form} setForm={setForm} employees={employees} />
            </Modal>
          ) : null
        }
      />
    );
  }
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0E2A3D" }}>
            Tasks
          </h1>
          <p style={{ fontSize: 13.5, color: "#9AABB8", marginTop: 2 }}>
            {tasks.length} total tasks
          </p>
        </div>
        <Button
          variant="primary"
          onClick={openAdd}
          icon={<span style={{ fontSize: 16 }}>+</span>}
        >
          Create Task
        </Button>
      </div>

      <div
        style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}
      >
        <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
          <input
            type="text"
            placeholder="Search tasks by title or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px 10px 36px",
              borderRadius: 8,
              border: "1.5px solid #E2E8EF",
              fontSize: 13.5,
              outline: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#9AABB8",
              display: "flex",
              alignItems: "center",
            }}
          >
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
          </div>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
          style={{
            border: "1.5px solid #E2E8EF",
            borderRadius: 8,
            padding: "0 12px",
            background: "#fff",
            fontSize: 13,
            color: "#5A7184",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <option value="all">All Statuses</option>
          <option value="assigned">Assigned</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value as any)}
          style={{
            border: "1.5px solid #E2E8EF",
            borderRadius: 8,
            padding: "0 12px",
            background: "#fff",
            fontSize: 13,
            color: "#5A7184",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <option value="all">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          border: "1px solid #E2E8EF",
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr
              style={{
                background: "#F7F9FB",
                borderBottom: "1px solid #E2E8EF",
              }}
            >
              {[
                "Task",
                "Category",
                "Priority",
                "Status",
                "Assigned To",
                "Delivery Date",
                "Actions",
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "11px 14px",
                    textAlign: "left",
                    fontSize: 11.5,
                    color: "#9AABB8",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    icon="📋"
                    title="No tasks found"
                    description="Adjust filters or create a new task."
                    action={{ label: "Create Task", onClick: openAdd }}
                  />
                </td>
              </tr>
            ) : (
              filtered.map((t, i) => {
                let matchedUser: any = null;
                if (t.assignedTo) {
                  matchedUser = employees.find(
                    (u) => String(u._id || u.id) === String(t.assignedTo),
                  );
                }
                const displayAssigneeName = matchedUser
                  ? matchedUser.full_name ||
                    matchedUser.name ||
                    matchedUser.email
                  : "Unassigned 👤";

                return (
                  <tr
                    key={t.id}
                    onClick={() => setDetail(t)}
                    style={{
                      borderTop: i > 0 ? "1px solid #F0F4F8" : "none",
                      cursor: "pointer",
                      transition: "background 0.1s",
                    }}
                    onMouseEnter={(e) =>
                      ((
                        e.currentTarget as HTMLTableRowElement
                      ).style.background = "#F7FBFF")
                    }
                    onMouseLeave={(e) =>
                      ((
                        e.currentTarget as HTMLTableRowElement
                      ).style.background = "")
                    }
                  >
                    <td style={{ padding: "12px 14px", maxWidth: 240 }}>
                      <p
                        style={{
                          fontSize: 13.5,
                          fontWeight: 500,
                          color: "#0E2A3D",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t.title}
                      </p>
                      <p
                        style={{
                          fontSize: 11.5,
                          color: "#9AABB8",
                          marginTop: 1,
                        }}
                      >
                        {t.estimatedMinutes}m estimated
                      </p>
                    </td>
                    <td
                      style={{
                        padding: "12px 14px",
                        fontSize: 13,
                        color: "#5A7184",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {t.category || "General"}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <StatusBadge
                        status={
                          t.status === "in_progress" ? "in-progress" : t.status
                        }
                      />
                    </td>
                    <td
                      style={{
                        padding: "12px 14px",
                        fontSize: 13,
                        color: "#5A7184",
                        fontWeight: 500,
                      }}
                    >
                      {displayAssigneeName}
                    </td>
                    <td
                      style={{
                        padding: "12px 14px",
                        fontSize: 12.5,
                        color: "#9AABB8",
                      }}
                    >
                      {formatDate(t.dueDate)}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div
                        style={{ display: "flex", gap: 8 }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => openEdit(t, e)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          style={{ color: "#EF4444", borderColor: "#FEE2E2" }}
                          onClick={(e) => openConfirmDelete(t, e)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {/* Add/Edit Task Popover Modal Dialog */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Task" : "Create Task"}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editing ? "Save Changes" : "Create Task"}
            </Button>
          </>
        }
      >
        <TaskForm form={form} setForm={setForm} employees={employees} />
      </Modal>

      {/* Secure Permanent Deletion Modal */}
      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Task"
        danger
        message={`Delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete Task"
        onConfirm={processDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// 📦 Core Sub-Component: Re-architected TaskForm feeding active database employee options safely
function TaskForm({
  form,
  setForm,
  employees = [],
}: {
  form: any;
  setForm: any;
  employees?: any[];
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}>
          Task Title
        </label>
        <input
          type="text"
          value={form.title}
          onChange={(e: any) =>
            setForm((f: any) => ({ ...f, title: e.target.value }))
          }
          placeholder="e.g. Audit server configurations"
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 8,
            border: "1px solid #E2E8EF",
            fontSize: 13.5,
            outline: "none",
          }}
          required
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}>
          Description
        </label>
        <textarea
          value={form.description}
          onChange={(e: any) =>
            setForm((f: any) => ({ ...f, description: e.target.value }))
          }
          placeholder="Describe the task in detail…"
          rows={3}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 8,
            border: "1px solid #E2E8EF",
            fontSize: 13.5,
            outline: "none",
            fontFamily: "inherit",
            resize: "vertical",
          }}
          required
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}>
            Priority
          </label>
          <select
            value={form.priority}
            onChange={(e: any) =>
              setForm((f: any) => ({ ...f, priority: e.target.value }))
            }
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #E2E8EF",
              fontSize: 13.5,
              background: "#fff",
              outline: "none",
            }}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}>
            Category
          </label>
          <select
            value={form.category}
            onChange={(e: any) =>
              setForm((f: any) => ({ ...f, category: e.target.value }))
            }
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #E2E8EF",
              fontSize: 13.5,
              background: "#fff",
              outline: "none",
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}>
            Assign To (Employee) *
          </label>
          <select
            value={form.assignedTo}
            onChange={(e: any) =>
              setForm((f: any) => ({ ...f, assignedTo: e.target.value }))
            }
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #E2E8EF",
              fontSize: 13.5,
              background: "#fff",
              outline: "none",
            }}
            required={employees.length > 0}
            disabled={employees.length === 0}
          >
            {employees.length === 0 ? (
              <option value="">No employees available</option>
            ) : (
              employees.map((emp: any) => (
                <option key={emp._id || emp.id} value={emp._id || emp.id}>
                  {emp.full_name || emp.name || emp.email}
                </option>
              ))
            )}
          </select>
          {employees.length === 0 && (
            <span
              style={{
                fontSize: 12,
                color: "#9AABB8",
                marginTop: 4,
                display: "block",
              }}
            >
              No employees found. Task will be created without assignment.
            </span>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}>
            Delivery Date
          </label>
          <input
            type="date"
            value={form.dueDate}
            onChange={(e: any) =>
              setForm((f: any) => ({ ...f, dueDate: e.target.value }))
            }
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #E2E8EF",
              fontSize: 13.5,
              outline: "none",
            }}
            required
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}>
            Est. Duration (minutes)
          </label>
          <input
            type="number"
            min="5"
            value={form.estimatedMinutes}
            onChange={(e: any) =>
              setForm((f: any) => ({ ...f, estimatedMinutes: e.target.value }))
            }
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #E2E8EF",
              fontSize: 13.5,
              outline: "none",
            }}
            required
          />
        </div>
      </div>
    </div>
  );
}
