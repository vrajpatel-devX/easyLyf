"use client";

interface SidebarProps {
  activePage: "chat" | "tasks";
  onNavigate: (page: "chat" | "tasks") => void;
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

      {/* Coming Soon Items */}
      <div className="sidebar-section-title">Coming Soon</div>

      <div className="nav-item" style={{ opacity: 0.4, cursor: "not-allowed" }}>
        <span className="nav-icon">📅</span>
        Calendar
      </div>
      <div className="nav-item" style={{ opacity: 0.4, cursor: "not-allowed" }}>
        <span className="nav-icon">💰</span>
        Finance
      </div>
      <div className="nav-item" style={{ opacity: 0.4, cursor: "not-allowed" }}>
        <span className="nav-icon">📝</span>
        Notes
      </div>
      <div className="nav-item" style={{ opacity: 0.4, cursor: "not-allowed" }}>
        <span className="nav-icon">🎯</span>
        Goals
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
