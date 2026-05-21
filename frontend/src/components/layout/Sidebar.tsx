"use client";

interface SidebarProps {
  activePage: "chat" | "tasks" | "reminders" | "calendar" | "finance" | "notes" | "habits" | "goals";
  onNavigate: (page: "chat" | "tasks" | "reminders" | "calendar" | "finance" | "notes" | "habits" | "goals") => void;
}

export default function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">⚡</div>
        <div>
          <div className="logo-text">easyLyf</div>
          <div className="logo-tag">OS</div>
        </div>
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
        <div className="user-card">
          <div className="user-avatar">U</div>
          <div className="user-info">
            <div className="user-name">User</div>
            <div className="user-role">Free Plan</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
