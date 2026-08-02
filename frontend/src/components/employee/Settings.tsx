import { useState, useEffect } from "react";
import { useToast } from "../ui/Toast";

export default function Settings() {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState("Loading...");
  const [email, setEmail] = useState("user@precision.io");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");


  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      try {
        
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split("")
            .map(function (c) {
              return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
            })
            .join(""),
        );

        const decoded = JSON.parse(jsonPayload);

       
        const liveEmail = decoded.email || decoded.username || "";
        if (liveEmail) {
          setEmail(liveEmail);
        }

       
        if (decoded.full_name || decoded.name) {
          setFullName(decoded.full_name || decoded.name);
        } else if (liveEmail) {
         
          const extracted = liveEmail.split("@")[0];
          const dynamicName =
            extracted.charAt(0).toUpperCase() + extracted.slice(1);
          setFullName(dynamicName);
        }
      } catch (e) {
        console.error("Error decoding dynamic token in settings", e);
      }
    }
  }, []);

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    showToast("Profile updated locally successfully!", "success");
  }

  function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    showToast("Password changed successfully!", "success");
    setCurrentPassword("");
    setNewPassword("");
  }
  const initials =
    fullName === "Loading..."
      ? ".."
      : fullName
          .split(" ")
          .map((n) => n)
          .join("")
          .toUpperCase()
          .slice(0, 2);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#0E2A3D" }}>
          Settings
        </h1>
        <p style={{ fontSize: 13, color: "#9AABB8", marginTop: 2 }}>
          Manage your account preferences
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Profile Card */}
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: 24,
            border: "1px solid #E2E8EF",
          }}
        >
          <h2
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#4A5A6A",
              marginBottom: 16,
            }}
          >
            Profile
          </h2>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginBottom: 24,
            }}
          >

            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "#E8F5FD",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#2AA6E8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: "#0E2A3D" }}>
                {fullName}
              </h3>
              <p style={{ fontSize: 13, color: "#9AABB8", marginTop: 2 }}>
                {email} · Operations Employee
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSaveProfile}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label
                style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}
              >
                Display Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "1px solid #E2E8EF",
                  fontSize: 14,
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label
                style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}
              >
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={email}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "1px solid #E2E8EF",
                  fontSize: 14,
                  background: "#F7F9FB",
                  color: "#9AABB8",
                  cursor: "not-allowed",
                }}
              />
              <span style={{ fontSize: 11.5, color: "#9AABB8", marginTop: 2 }}>
                Contact your admin to change your email.
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: 4,
              }}
            >
              <button
                type="submit"
                style={{
                  padding: "8px 16px",
                  background: "#0E2A3D",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Card */}
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: 24,
            border: "1px solid #E2E8EF",
            marginBottom: 40,
          }}
        >
          <h2
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#4A5A6A",
              marginBottom: 16,
            }}
          >
            Change Password
          </h2>

          <form
            onSubmit={handleChangePassword}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label
                style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}
              >
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "1px solid #E2E8EF",
                  fontSize: 14,
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label
                style={{ fontSize: 13, fontWeight: 600, color: "#4A5A6A" }}
              >
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: "1px solid #E2E8EF",
                  fontSize: 14,
                  outline: "none",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: 4,
              }}
            >
              <button
                type="submit"
                style={{
                  padding: "8px 16px",
                  background: "#0E2A3D",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
