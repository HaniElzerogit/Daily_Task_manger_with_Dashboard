import React, { useState, useEffect } from "react";
import { useRef } from "react";
import { api } from "../../data/api";
import { useToast } from "../ui/Toast";

type EmpPage = "my-tasks" | "settings";

interface Props {
  current: EmpPage;
  onChange: (p: EmpPage) => void;
  onSwitchRole: () => void;
}

interface NotificationItem {
  id: string | number;
  type: string;
  message: string;
  task_id?: string | number;
  is_read: boolean;
  created_at: string;
}

const navItems: { id: EmpPage; label: string; icon: JSX.Element }[] = [
  {
    id: "my-tasks",
    label: "My Tasks",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="3" y="3" width="14" height="14" rx="3" />
        <path d="M7 10l2 2 4-4" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="10" cy="10" r="3" />
        <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M14.3 4.3l-1.4 1.4M4.3 14.3l1.4 1.4" />
      </svg>
    ),
  },
];

export default function EmployeeNav({
  current,
  onChange,
  onSwitchRole,
}: Props) {
  const { showToast } = useToast();
  const [userInitials, setUserInitials] = useState("..");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const prevCountRef = useRef<number>(0);
  const mountedRef = useRef(false);

 
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      try {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split("")
            .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
            .join(""),
        );
        const decoded = JSON.parse(jsonPayload);
        const email = decoded.email || decoded.username || "user@precision.io";
        const fullName =
          decoded.full_name || decoded.name || email.split("@")[0];
        const initials = fullName
          .split(" ")
          .map((n: string) => n)
          .join("")
          .toUpperCase()
          .slice(0, 2);
        setUserInitials(initials || "EE");
      } catch (e) {
        setUserInitials("EE");
      }
    }
  }, []);

  async function loadNotifications() {
    try {

      const response = await fetch("http://localhost:3000/notifications", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`, // Calibrated to strict standard PascalCase 💡
        },
      });

      if (response.ok) {
        const result = await response.json();

        // Universal extractor capturing the nested payload collection safely
        let myLiveNotifications = [];
        if (Array.isArray(result)) {
          myLiveNotifications = result;
        } else if (result && Array.isArray(result.data)) {
          myLiveNotifications = result.data;
        } else if (
          result &&
          result.result &&
          Array.isArray(result.result.data)
        ) {
          myLiveNotifications = result.result.data;
        }

        setNotifications(myLiveNotifications);

   
        const calculatedUnread =
          result.unread_count !== undefined
            ? result.unread_count
            : result.result?.unread_count !== undefined
              ? result.result.unread_count
              : myLiveNotifications.length;

        setUnreadCount(calculatedUnread);
      }
    } catch (err) {
      console.error(
        "Failed to sync live notifications to UI context stream:",
        err,
      );
    }
  }

  // Play a short notification tone via WebAudio API
  function playNotificationSound() {
    try {
      const ctx = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = 880;
      g.gain.value = 0.0001;
      o.connect(g);
      g.connect(ctx.destination);
      // ramp to audible
      g.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 0.02);
      o.start();
      setTimeout(() => {
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.02);
        o.stop(ctx.currentTime + 0.04);
        ctx.close();
      }, 160);
    } catch (e) {
      // fallback: try simple Audio beep (if provided by browser)
      try {
        const a = new Audio();
        // tiny data URI silent placeholder — creating oscillator is preferred
        a.play().catch(() => {});
      } catch (er) {
        // ignore
      }
    }
  }

  // Detect new notifications and trigger sound + toast visual cue
  useEffect(() => {
    const prev = prevCountRef.current || 0;
    const current = notifications.length;
    if (mountedRef.current && current > prev) {
      // play sound once for new arrival
      playNotificationSound();
      // show a lightweight toast for the newest notification
      const newest =
        notifications[0] || notifications[notifications.length - 1];
      if (newest) showToast(newest.message, "info");
    }
    prevCountRef.current = current;
    mountedRef.current = true;
  }, [notifications]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 10000);
    return () => clearInterval(interval);
  }, []);


  async function handleMarkAsRead(id: string | number) {
    try {
      await api.markNotificationAsRead(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setUnreadCount((c) => Math.max(c - 1, 0));
      showToast("Notification marked as read", "success");
    } catch (err) {
      console.error(err);
    }
  }


  async function handleMarkAllRead() {
    try {
      await api.markAllNotificationsAsRead();
      setNotifications([]);
      setUnreadCount(0);
      showToast("All notifications cleared!", "success");
    } catch (err) {
      console.error(err);
    }
  }
  return (
    <>
      {/* Top Header */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: "#fff",
          borderBottom: "1px solid #E2E8EF",
          padding: "0 20px",
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 28,
              height: 28,
              background: "#2AA6E8",
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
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
          <span
            style={{
              fontWeight: 700,
              fontSize: 15,
              color: "#0E2A3D",
              letterSpacing: "-0.02em",
            }}
          >
            Precision
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            position: "relative",
          }}
        >
        
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              position: "relative",
              padding: 4,
              display: "flex",
              alignItems: "center",
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4A5A6A"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  background: "#EF4444",
                  color: "#fff",
                  fontSize: 9,
                  fontWeight: 700,
                  borderRadius: "50%",
                  width: 15,
                  height: 15,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "2px solid #fff",
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

         
          {showDropdown && (
            <div
              style={{
                position: "absolute",
                top: 42,
                right: 0,
                width: 300,
                background: "#fff",
                borderRadius: 12,
                border: "1px solid #E2E8EF",
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                zIndex: 1000,
              }}
            >
              <div
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid #E2E8EF",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: "#F8FAFC",
                }}
              >
                <span
                  style={{ fontSize: 13, fontWeight: 600, color: "#0E2A3D" }}
                >
                  Notifications
                </span>
                {notifications.length > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    style={{
                      fontSize: 11,
                      color: "#2AA6E8",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontWeight: 500,
                    }}
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div style={{ maxHeight: 240, overflowY: "auto" }}>
                {notifications.length === 0 ? (
                  <div
                    style={{
                      padding: "24px 16px",
                      textAlign: "center",
                      color: "#9AABB8",
                      fontSize: 12.5,
                    }}
                  >
                    🔔 No new notifications
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleMarkAsRead(item.id)}
                      style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #F1F5F9",
                        cursor: "pointer",
                        transition: "background 0.15s",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                        background: "#FFF",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "#F8FAFC")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "#FFF")
                      }
                    >
                      <p
                        style={{
                          fontSize: 12.5,
                          color: "#0E2A3D",
                          lineHeight: 1.4,
                          textAlign: "left",
                        }}
                      >
                        {item.message}
                      </p>
                      <span style={{ fontSize: 10, color: "#9AABB8" }}>
                        {new Date(item.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

   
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
            }}
          >
            {userInitials}
          </div>
        </div>
      </header>

      {/* Bottom Nav */}
      <nav
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: "#fff",
          borderTop: "1px solid #E2E8EF",
          display: "flex",
          alignItems: "stretch",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {navItems.map((item) => {
          const active = current === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onChange(item.id);
                setShowDropdown(false);
              }}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
                padding: "10px 4px",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: active ? "#2AA6E8" : "#9AABB8",
                transition: "color 0.15s",
                fontFamily: "inherit",
                position: "relative",
              }}
            >
              {active && (
                <span
                  style={{
                    position: "absolute",
                    top: 0,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 32,
                    height: 2.5,
                    background: "#2AA6E8",
                    borderRadius: "0 0 3px 3px",
                  }}
                />
              )}
              {item.icon}
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: active ? 600 : 400,
                  letterSpacing: "0.01em",
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}


        <button
          onClick={onSwitchRole}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 3,
            padding: "10px 4px",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#EF4444",
            transition: "color 0.15s",
            fontFamily: "inherit",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span
            style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.01em" }}
          >
            Logout Session
          </span>
        </button>
      </nav>
    </>
  );
}
