import { useState, useEffect } from "react";
import { api } from "../../data/api";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import EmptyState from "../shared/EmptyState";
import { useToast } from "../ui/Toast";

interface BackendUser {
  _id: string;
  full_name: string;
  email: string;
  role: string;
  timezone?: string;
  created_at?: string;
}

export default function AdminUsers() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<BackendUser[]>([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "employee",
    timezone: "Asia/Riyadh",
  });

  // 1. Fetch system users from database collection context smoothly
  async function loadUsers() {
    try {
      const data = await api.getEmployees();
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (err) {
      console.error("Failed to load users from database context:", err);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  // Filter dynamic local array states safely avoiding lowercase crashes
  const filtered = users.filter((u) => {
    const nameStr = u.full_name || (u as any).name || "";
    const emailStr = u.email || "";
    return (
      nameStr.toLowerCase().includes(search.toLowerCase()) ||
      emailStr.toLowerCase().includes(search.toLowerCase())
    );
  });

  function openAdd() {
    setForm({
      fullName: "",
      email: "",
      password: "",
      role: "employee",
      timezone: "Asia/Riyadh",
    });
    setModalOpen(true);
  }

  // Dispatch network payload request to register new employee records
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.password.trim()) {
      return;
    }

    setLoading(true);
    try {
      await api.createUser({
        full_name: form.fullName,
        email: form.email,
        password: form.password,
        role: form.role,
        timezone: form.timezone,
      });

      showToast("User created successfully in database!", "success");
      setModalOpen(false);
      loadUsers(); 
    } catch (err: any) {
      showToast(err.message || "Error creating user record", "error");
    } finally {
      setLoading(false);
    }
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
            Users Management
          </h1>
          <p style={{ fontSize: 13.5, color: "#9AABB8", marginTop: 2 }}>
            {users.length} total members in database
          </p>
        </div>
        <Button
          variant="primary"
          onClick={openAdd}
          icon={<span style={{ fontSize: 16 }}>+</span>}
        >
          Add User
        </Button>
      </div>


      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <Input
            placeholder="Search users by name or email…"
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
              {["Full Name", "Email Address", "Role", "Timezone"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "12px 14px",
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
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4}>
                  <EmptyState
                    icon="👤"
                    title="No users found"
                    description="There are no users matching your criteria."
                    action={{ label: "Add New User", onClick: openAdd }}
                  />
                </td>
              </tr>
            ) : (
              filtered.map((user, i) => {
                const userDisplayName =
                  user.full_name || (user as any).name || "Operations User";

                return (
                  <tr
                    key={user._id || i}
                    style={{
                      borderTop: i > 0 ? "1px solid #F0F4F8" : "none",
                      transition: "background 0.1s",
                    }}
                  >
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: "#0E2A3D",
                      }}
                    >
                      {userDisplayName}
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#5A7184",
                      }}
                    >
                      {user.email}
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#0E2A3D",
                      }}
                    >
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          fontSize: 11.5,
                          fontWeight: 600,
                          textTransform: "uppercase",
                          background:
                            user.role === "admin" ? "#FFF3E0" : "#E8F5E9",
                          color: user.role === "admin" ? "#E65100" : "#2E7D32",
                        }}
                      >
                        {user.role || "employee"}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#9AABB8",
                        fontWeight: 500,
                      }}
                    >
                      {user.timezone || "Asia/Riyadh"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      <Modal
        open={modalOpen}
        title="Add New User to Database"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={loading}>
              {loading ? "Saving to MongoDB..." : "Save User"}
            </Button>
          </>
        }
      >
        <form
          onSubmit={handleSave}
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          <Input
            label="Full Name"
            placeholder="e.g. Hani Mansour"
            value={form.fullName}
            onChange={(e) =>
              setForm((p) => ({ ...p, fullName: e.target.value }))
            }
            required
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="hani_e@example.com"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) =>
              setForm((p) => ({ ...p, password: e.target.value }))
            }
            required
          />
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
          >
  
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label
                style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}
              >
                Role
              </label>
              <select
                value={form.role}
                onChange={(e) =>
                  setForm((p) => ({ ...p, role: e.target.value }))
                }
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #E2E8EF",
                  fontSize: 13.5,
                  background: "#fff",
                  outline: "none",
                  fontFamily: "inherit",
                }}
              >
                <option value="employee">Employee</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label
                style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}
              >
                Timezone
              </label>
              <select
                value={form.timezone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, timezone: e.target.value }))
                }
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #E2E8EF",
                  fontSize: 13.5,
                  background: "#fff",
                  outline: "none",
                  fontFamily: "inherit",
                }}
              >
                <option value="Asia/Riyadh">Riyadh (GMT+3)</option>
                <option value="Asia/Damascus">Damascus (GMT+3)</option>
                <option value="Asia/Dubai">Dubai (GMT+4)</option>
                <option value="UTC">UTC (Universal)</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
