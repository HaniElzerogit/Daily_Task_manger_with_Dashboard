import { useState, useEffect } from "react";
import { api } from "../../data/api";

type AdminPage = "overview" | "users" | "tasks";

interface Props {
  current: AdminPage;
  onChange: (p: AdminPage) => void;
  onSwitchRole: () => void;
}

const navItems: { id: AdminPage; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "⊞" },
  { id: "users", label: "Users", icon: "👤" },
  { id: "tasks", label: "Tasks", icon: "📋" },
];

export default function AdminSidebar({ current, onChange }: Props) {
  const [adminName, setAdminName] = useState<string>("Main Administrator");

  useEffect(() => {
    const savedEmail = localStorage.getItem("user_email") || "";
    if (savedEmail && savedEmail.includes("@")) {
      const emailPrefix = savedEmail.split("@")[0];
    
      const cleanName =
        emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1);
      setAdminName(cleanName);
    } else {
      setAdminName("Admin Root");
    }
  }, [current]); 

  const handleLogout = () => {
    api.logout();
    localStorage.clear(); 
    window.location.href = "/login";
  };

  return (
    <aside
      style={{
        width: 240,
        background: "#0E2A3D",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        position: "sticky",
        top: 0,
        flexShrink: 0,
      }}
    >
      
      <div
        style={{
          padding: "24px 20px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              background: "#2AA6E8",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <rect x="2" y="2" width="6" height="6" rx="1.5" fill="white" />
              <rect
                x="10"
                y="2"
                width="6"
                height="6"
                rx="1.5"
                fill="white"
                fillOpacity="0.5"
              />
              <rect
                x="2"
                y="10"
                width="6"
                height="6"
                rx="1.5"
                fill="white"
                fillOpacity="0.5"
              />
              <rect x="10" y="10" width="6" height="6" rx="1.5" fill="white" />
            </svg>
          </div>
          <div>
            <p
              style={{
                color: "#fff",
                fontWeight: 700,
                fontSize: 16,
                letterSpacing: "-0.02em",
                lineHeight: 1,
              }}
            >
              Precision
            </p>
            <p
              style={{
                color: "#2AA6E8",
                fontSize: 10,
                fontWeight: 500,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginTop: 2,
              }}
            >
              Admin Panel
            </p>
          </div>
        </div>
      </div>

      {/* Nav Direction Router Buttons */}
      <nav
        style={{
          flex: 1,
          padding: "16px 12px",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <p
          style={{
            fontSize: 10,
            fontWeight: 600,
            color: "rgba(255,255,255,0.3)",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            padding: "4px 10px",
            marginBottom: 4,
          }}
        >
          Management
        </p>
        {navItems.map((item) => {
          const active = current === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 12px",
                borderRadius: 8,
                background: active ? "#2AA6E8" : "transparent",
                border: "none",
                cursor: "pointer",
                color: active ? "#fff" : "rgba(255,255,255,0.55)",
                fontSize: 13.5,
                fontWeight: active ? 600 : 400,
                textAlign: "left",
                width: "100%",
                transition: "all 0.15s",
                fontFamily: "inherit",
              }}
              onMouseEnter={(e) => {
                if (!active)
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(255,255,255,0.06)";
              }}
              onMouseLeave={(e) => {
                if (!active)
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "transparent";
              }}
            >
              <span style={{ fontSize: 15 }}>{item.icon}</span>
              {item.label}
              {active && (
                <span
                  style={{
                    marginLeft: "auto",
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.6)",
                  }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Profile Grid Summary */}
      <div
        style={{
          padding: "16px 12px",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 10px",
            borderRadius: 8,
            background: "rgba(255,255,255,0.04)",
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "#2AA6E8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              color: "#fff",
              flexShrink: 0,
            }}
          >
            👤
          </div>
          <div style={{ minWidth: 0 }}>
            <p
              style={{
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {adminName}
            </p>
            <p
              style={{
                color: "rgba(255,255,255,0.4)",
                fontSize: 11,
                marginTop: 1,
              }}
            >
              System Administrator
            </p>
          </div>
        </div>

       
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 8,
            border: "none",
            background: "transparent",
            color: "#EF4444",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "all 0.15s",
            textAlign: "left",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              "rgba(239,68,68,0.08)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              "transparent";
          }}
        >
          <span style={{ fontSize: 16, fontWeight: 700 }}>↩</span> Logout
        </button>
      </div>
    </aside>
  );
}

export type { AdminPage };
