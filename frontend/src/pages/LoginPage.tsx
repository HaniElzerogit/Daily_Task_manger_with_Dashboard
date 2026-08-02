import { useState } from "react";
import { api } from "../data/api";

interface LoginProps {
  onLoginSuccess: () => void;
}

export default function LoginPage({ onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.login({ email, password });
      if (res && res.access_token) {
        const adminObject = res.user || res.admin || res;

        const userRole = adminObject.role || "employee";
        const realAdminName =
          adminObject.full_name || adminObject.name || email.split("@")[0];

        localStorage.setItem("user_role", userRole);
        localStorage.setItem("user_name", realAdminName);
        localStorage.setItem("user_email", email);
        localStorage.setItem("access_token", res.access_token);

        onLoginSuccess();
      } else {
        setError("Invalid response from authentication server");
      }
    } catch (err: any) {
      console.error("Authentication handshake error:", err);
      setError(
        err.message || "Unauthorized credentials or database network failure",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(135deg, #0E2A3D 0%, #1A4A6B 50%, #0E2A3D 100%)",
        padding: 20,
        fontFamily: "inherit",
      }}
    >
      <div style={{ width: "100%", maxWidth: 420, margin: "auto" }}>
        {/* Logo Identifier Header */}
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div
            style={{
              width: 52,
              height: 52,
              background: "#2AA6E8",
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 14px",
            }}
          >
            <svg width="28" height="28" viewBox="0 0 18 18" fill="none">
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
          <h1
            style={{
              color: "#fff",
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "-0.03em",
            }}
          >
            Precision
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.5)",
              fontSize: 13.5,
              marginTop: 4,
            }}
          >
            Task Management System
          </p>
        </div>

        {/* Credentials Form Card Panel */}
        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: "32px 28px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
          }}
        >
          {error && (
            <div
              style={{
                padding: "10px 12px",
                background: "#FFF0F0",
                border: "1px solid #FFD0D0",
                color: "#D03030",
                borderRadius: 8,
                fontSize: 13,
                marginBottom: 16,
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#4A5A6A",
                  textAlign: "left",
                }}
              >
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@domain.com"
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 10,
                  border: "1px solid #E2E8EF",
                  fontSize: 14,
                  outline: "none",
                  direction: "ltr",
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#4A5A6A",
                  textAlign: "left",
                }}
              >
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 10,
                  border: "1px solid #E2E8EF",
                  fontSize: 14,
                  outline: "none",
                  direction: "ltr",
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 10,
                background: "#2AA6E8",
                color: "#fff",
                fontSize: 15,
                fontWeight: 600,
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "background 0.2s",
                marginTop: 8,
              }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
