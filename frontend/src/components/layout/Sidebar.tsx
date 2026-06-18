"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

type PageType = "chat" | "tasks" | "reminders" | "calendar" | "finance" | "notes" | "habits" | "goals" | "profile";

interface SidebarProps {
  activePage: PageType;
  onNavigate: (page: PageType) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

interface UserInfo {
  name: string;
  email: string;
}

export default function Sidebar({ activePage, onNavigate, isOpen, onClose }: SidebarProps) {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await apiFetch("/auth/me");
        if (res.ok) {
          const data = await res.json();
          setUserInfo({ name: data.name, email: data.email });
        }
      } catch {}
    };
    fetchUser();
  }, []);

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`mobile-overlay ${isOpen ? "open" : ""}`} 
        onClick={onClose}
      />
      
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        {/* Logo */}
        <div className="sidebar-logo" style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="logo-icon">⚡</div>
            <div>
              <div className="logo-text">easyLyf</div>
              <div className="logo-text" style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400, marginLeft: '-2px', background: 'none', WebkitTextFillColor: 'initial', backgroundClip: 'initial' }}>OS</div>
            </div>
          </div>
          {onClose && (
            <button className="sidebar-close-btn" onClick={onClose} style={{ display: 'none' }}>
              ✕
            </button>
          )}
        </div>

      {/* Navigation */}
      <div className="sidebar-section-title">Main</div>

      <button
        className={`nav-item ${activePage === "chat" ? "active" : ""}`}
        onClick={() => onNavigate("chat")}
      >
        <span className="nav-icon">💬</span>
        Chat
      </button>

      <button
        className={`nav-item ${activePage === "tasks" ? "active" : ""}`}
        onClick={() => onNavigate("tasks")}
      >
        <span className="nav-icon">✅</span>
        Tasks
      </button>

      <button
        className={`nav-item ${activePage === "reminders" ? "active" : ""}`}
        onClick={() => onNavigate("reminders")}
      >
        <span className="nav-icon">⏰</span>
        Reminders
      </button>

      <button
        className={`nav-item ${activePage === "calendar" ? "active" : ""}`}
        onClick={() => onNavigate("calendar")}
      >
        <span className="nav-icon">📅</span>
        Calendar
      </button>
      
      <button
        className={`nav-item ${activePage === "finance" ? "active" : ""}`}
        onClick={() => onNavigate("finance")}
      >
        <span className="nav-icon">💰</span>
        Finance
      </button>

      <button
        className={`nav-item ${activePage === "notes" ? "active" : ""}`}
        onClick={() => onNavigate("notes")}
      >
        <span className="nav-icon">📝</span>
        Notes
      </button>

      <button
        className={`nav-item ${activePage === "habits" ? "active" : ""}`}
        onClick={() => onNavigate("habits")}
      >
        <span className="nav-icon">📈</span>
        Habits
      </button>

      <button
        className={`nav-item ${activePage === "goals" ? "active" : ""}`}
        onClick={() => onNavigate("goals")}
      >
        <span className="nav-icon">🎯</span>
        Goals
      </button>

      {/* Coming Soon Items */}
      <div className="sidebar-section-title">Coming Soon</div>

      <div className="nav-item" style={{ opacity: 0.4, cursor: "not-allowed" }}>
        <span className="nav-icon">📊</span>
        Analytics
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <button
          className={`nav-item ${activePage === "profile" ? "active" : ""}`}
          onClick={() => onNavigate("profile")}
          style={{ marginBottom: 4 }}
        >
          <div style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 700,
            color: "#fff",
            flexShrink: 0,
          }}>
            {userInfo?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {userInfo?.name || "User"}
            </span>
            <span style={{ fontSize: 11, color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {userInfo?.email || "Free Plan"}
            </span>
          </div>
        </button>
        <button 
          className="nav-item"
          onClick={() => {
            localStorage.removeItem('token');
            window.location.href = '/auth';
          }}
          style={{ color: "#f87171" }}
        >
          <span className="nav-icon">🚪</span>
          Sign Out
        </button>
      </div>
    </aside>
    </>
  );
}
