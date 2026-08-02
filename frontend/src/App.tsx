import { useState, useEffect } from "react";
import AdminSidebar, { type AdminPage } from "./components/admin/AdminSidebar";
import AdminOverview from "./components/admin/AdminOverview";
import AdminUsers from "./components/admin/AdminUsers";
import AdminTasks from "./components/admin/AdminTasks";
import EmployeeNav, { type EmpPage } from "./components/employee/EmployeeNav";
import MyTasks from "./components/employee/MyTasks";
import Settings from "./components/employee/Settings";
import LoginPage from "./pages/LoginPage";
import { api } from "./data/api";

export default function App() {
  const [adminTab, setAdminTab] = useState<AdminPage>("overview");
  const [empPage, setEmpPage] = useState<EmpPage>("my-tasks");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<string>("");
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const role = localStorage.getItem("user_role") || "";

    setIsAuthenticated(!!token);
    setUserRole(role);
    setCheckingAuth(false);
  }, []);

  const handleLogout = () => {
    api.logout();
    localStorage.removeItem("user_email");
    setIsAuthenticated(false);
    setUserRole("");
    setEmpPage("my-tasks");
  };

  if (checkingAuth) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "100px 0",
          color: "#9AABB8",
          fontFamily: "inherit",
        }}
      >
        <p style={{ fontSize: 14 }}>
          Verifying workspace security authentication...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLoginSuccess={() => {
          setIsAuthenticated(true);
          setUserRole(localStorage.getItem("user_role") || "");
        }}
      />
    );
  }

  if (userRole === "employee" || userRole === "user") {
    return (
      <div
        style={{
          display: "flex",
          background: "#F7F9FB",
          minHeight: "100vh",
          width: "100%",
        }}
      >
        <EmployeeNav
          current={empPage}
          onChange={(p) => setEmpPage(p)}
          onSwitchRole={handleLogout}
        />

        <main
          style={{
            flex: 1,
            padding: "96px 24px 92px",
            overflowY: "auto",
            height: "100vh",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div style={{ width: "100%", maxWidth: 860, margin: "0 auto" }}>
            {empPage === "my-tasks" && (
              <MyTasks onViewDetail={() => undefined} />
            )}
            {empPage === "settings" && <Settings />}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        background: "#F7F9FB",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <AdminSidebar
        current={adminTab}
        onChange={(tab) => setAdminTab(tab)}
        onSwitchRole={() => {}}
      />

      <main
        style={{
          flex: 1,
          padding: "48px 24px 32px",
          overflowY: "auto",
          height: "100vh",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div style={{ width: "100%", maxWidth: 900, margin: "0 auto" }}>
          {adminTab === "overview" && (
            <AdminOverview onViewTasks={() => setAdminTab("tasks")} />
          )}
          {adminTab === "users" && <AdminUsers />}
          {adminTab === "tasks" && <AdminTasks />}
        </div>
      </main>
    </div>
  );
}
