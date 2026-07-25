"use client";

import { apiFetch } from "@/lib/api";
import { useState, useCallback } from "react";
import { useCachedFetch } from "@/lib/useCachedFetch";
import "./reminders.css";
import "./reminders-mobile.css";

const API_BASE = "http://127.0.0.1:8000";

interface Reminder {
  id: number;
  title: string;
  description: string | null;
  reminder_time: string;
  status: string;
  created_at: string;
}

export default function RemindersPage() {
  const [filter, setFilter] = useState<"all" | "pending" | "sent">("all");
  const [showModal, setShowModal] = useState(false);
  const [isRepeatDropdownOpen, setIsRepeatDropdownOpen] = useState(false);
  const [newReminder, setNewReminder] = useState<{
    title: string;
    description: string;
    reminder_time: string;
    repeat: string;
    custom_days: number[];
  }>({
    title: "",
    description: "",
    reminder_time: "",
    repeat: "None",
    custom_days: [],
  });

  const weekDays = [
    { label: "M", value: 0 },
    { label: "T", value: 1 },
    { label: "W", value: 2 },
    { label: "T", value: 3 },
    { label: "F", value: 4 },
    { label: "S", value: 5 },
    { label: "S", value: 6 }
  ];

  const fetchRemindersRaw = useCallback(async (): Promise<Reminder[]> => {
    const res = await apiFetch(`${API_BASE}/api/reminders/`);
    if (!res.ok) throw new Error("Failed to fetch reminders");
    return res.json();
  }, []);

  const { data: reminders = [], revalidate: fetchReminders } = useCachedFetch<Reminder[]>("reminders", fetchRemindersRaw);

  const handleCreateReminder = () => {
    if (!newReminder.title.trim() || !newReminder.reminder_time) return;

    const payload = {
      title: newReminder.title,
      description: newReminder.description,
      reminder_time: newReminder.reminder_time,
      is_recurring: newReminder.repeat !== "None",
      recurrence_rule: newReminder.repeat === "Custom" ? JSON.stringify(newReminder.custom_days) : newReminder.repeat,
    };

    setNewReminder({ title: "", description: "", reminder_time: "", repeat: "None", custom_days: [] });
    setShowModal(false);

    apiFetch(`${API_BASE}/api/reminders/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to create reminder");
        fetchReminders();
      })
      .catch((err) => {
        console.error("Failed to create reminder:", err);
        window.alert("Failed to create reminder. Please try again.");
      });
  };

  const deleteReminder = async (id: number) => {
    try {
      await apiFetch(`${API_BASE}/api/reminders/${id}`, { method: "DELETE" });
      fetchReminders();
    } catch (err) {
      console.error("Failed to delete reminder:", err);
    }
  };

  const clearAllReminders = async () => {
    if (!window.confirm("Are you sure you want to delete all reminders? This action cannot be undone.")) {
      return;
    }
    try {
      await apiFetch(`${API_BASE}/api/reminders/`, { method: "DELETE" });
      fetchReminders();
    } catch (err) {
      console.error("Failed to clear reminders:", err);
    }
  };

  const pendingCount = reminders.filter(r => r.status === "pending").length;
  const sentCount = reminders.filter(r => r.status === "sent").length;
  const progressPercent = reminders.length > 0 ? Math.round((sentCount / reminders.length) * 100) : 0;

  const filteredReminders = reminders.filter(r => filter === "all" || r.status === filter);

  return (
    <div className="reminders-page">
      {/* Desktop Sidebar */}
      <aside className="reminders-sidebar">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div className="reminder-icon-box" style={{ width: "40px", height: "40px", fontSize: "18px", background: "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)" }}>⏰</div>
          <h2 style={{ fontSize: "20px", fontWeight: 700, margin: 0 }}>Reminders</h2>
        </div>

        <nav className="sidebar-section">
          <h3 className="sidebar-title">Navigation</h3>
          <button
            className={`sidebar-nav-item ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            <span>All Reminders</span>
            <span className="sidebar-nav-badge">{reminders.length}</span>
          </button>
          <button
            className={`sidebar-nav-item ${filter === "pending" ? "active" : ""}`}
            onClick={() => setFilter("pending")}
          >
            <span>Pending</span>
            <span className="sidebar-nav-badge">{pendingCount}</span>
          </button>
          <button
            className={`sidebar-nav-item ${filter === "sent" ? "active" : ""}`}
            onClick={() => setFilter("sent")}
          >
            <span>Sent</span>
            <span className="sidebar-nav-badge">{sentCount}</span>
          </button>
        </nav>

        <div className="sidebar-section">
          <h3 className="sidebar-title">Progress</h3>
          <div className="sidebar-progress-bar">
            <div className="sidebar-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <p className="sidebar-progress-text">{progressPercent}% completed</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="reminders-main">
        {/* Header */}
        <header className="reminders-header">
          <div className="reminders-title-wrapper">
            <h1 className="reminders-title">My Reminders</h1>
            <p className="reminders-subtitle">Never miss a beat with smart alerts.</p>
          </div>
          {/* Desktop-only header actions */}
          <div className="reminders-header-actions desktop-only">
            {reminders.length > 0 && (
              <button className="reminders-clear-btn" onClick={clearAllReminders}>
                <span>🗑️</span> Clear All
              </button>
            )}
            <button className="reminders-add-btn" onClick={() => setShowModal(true)}>
              <span>+</span> New Reminder
            </button>
          </div>
        </header>

        {/* ===== MOBILE INLINE NAVIGATION ===== */}
        <div className="reminders-mobile-nav">
          {/* Progress Card */}
          <div className="mobile-progress-card">
            <div className="mobile-progress-header">
              <span className="mobile-progress-label">REMINDER PROGRESS</span>
              <span className="mobile-progress-percent">{progressPercent}% Completed</span>
            </div>
            <div className="mobile-progress-bar">
              <div
                className="mobile-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mobile-filter-tabs">
            <button
              className={`mobile-filter-tab ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All <span className="mobile-filter-count">{reminders.length}</span>
            </button>
            <button
              className={`mobile-filter-tab ${filter === "pending" ? "active" : ""}`}
              onClick={() => setFilter("pending")}
            >
              Pending <span className="mobile-filter-count">{pendingCount}</span>
            </button>
            <button
              className={`mobile-filter-tab ${filter === "sent" ? "active" : ""}`}
              onClick={() => setFilter("sent")}
            >
              Sent <span className="mobile-filter-count">{sentCount}</span>
            </button>
          </div>

          {/* Mobile Action Buttons */}
          <div className="mobile-actions">
            <button className="mobile-add-btn" onClick={() => setShowModal(true)}>
              <span>+</span> New Reminder
            </button>
            {reminders.length > 0 && (
              <button className="mobile-clear-btn" onClick={clearAllReminders}>
                🗑️
              </button>
            )}
          </div>
        </div>
        {/* ===== END MOBILE NAV ===== */}

        {/* Reminders List */}
        {filteredReminders.length === 0 ? (
          <div className="reminders-empty">
            <div className="reminders-empty-icon">⏰</div>
            <h3>No reminders found</h3>
            <p>
              {filter === "all"
                ? "Set your first reminder to stay on track!"
                : `You don't have any ${filter} reminders.`}
            </p>
          </div>
        ) : (
          <div className="reminders-list">
            {filteredReminders.map((reminder) => (
              <div key={reminder.id} className="reminder-card">
                <div className="reminder-icon-box" style={{ color: reminder.status === "sent" ? "#10b981" : "#f59e0b" }}>
                  {reminder.status === "sent" ? "🔔" : "⏰"}
                </div>
                <div className="reminder-card-content">
                  <div className={`reminder-card-title ${reminder.status === "sent" ? "completed" : ""}`}>
                    {reminder.title}
                  </div>
                  <div className="reminder-card-time">
                    <span>📅</span> {new Date(reminder.reminder_time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                  </div>
                </div>
                <div className="reminder-card-meta">
                  <span className={`reminder-status-badge ${reminder.status}`}>
                    {reminder.status}
                  </span>
                  <button
                    className="reminder-delete-btn"
                    onClick={() => deleteReminder(reminder.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* New Reminder Modal */}
      {showModal && (
        <div className="reminder-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="reminder-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="reminder-modal-title">⏰ New Reminder</h2>
            <p className="reminder-modal-subtitle">What should we remind you about?</p>

            <div className="reminder-modal-field">
              <label className="reminder-modal-label">TITLE</label>
              <input
                className="reminder-modal-input"
                placeholder="Remind me to..."
                value={newReminder.title}
                onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                autoFocus
              />
            </div>

            <div className="reminder-modal-field">
              <label className="reminder-modal-label">TIME & DATE</label>
              <input
                type="datetime-local"
                className="reminder-modal-input"
                value={newReminder.reminder_time}
                onChange={(e) => setNewReminder({ ...newReminder, reminder_time: e.target.value })}
              />
            </div>

            <div className="reminder-modal-field">
              <label className="reminder-modal-label">REPEAT</label>
              <div 
                className="reminder-modal-input" 
                style={{ position: "relative", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                onClick={() => setIsRepeatDropdownOpen(!isRepeatDropdownOpen)}
              >
                <span>{newReminder.repeat}</span>
                <span style={{ fontSize: "12px", transform: isRepeatDropdownOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▼</span>
                
                {isRepeatDropdownOpen && (
                  <div style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    marginTop: "8px",
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border-glass)",
                    borderRadius: "16px",
                    overflow: "hidden",
                    zIndex: 10,
                    boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
                  }}>
                    {["None", "Daily", "Weekly", "Mon-Fri", "Custom"].map(option => (
                      <div
                        key={option}
                        style={{
                          padding: "12px 16px",
                          color: newReminder.repeat === option ? "white" : "var(--text-secondary)",
                          background: newReminder.repeat === option ? "rgba(255, 255, 255, 0.05)" : "transparent",
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setNewReminder({ ...newReminder, repeat: option });
                          setIsRepeatDropdownOpen(false);
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)"}
                        onMouseLeave={(e) => e.currentTarget.style.background = newReminder.repeat === option ? "rgba(255, 255, 255, 0.05)" : "transparent"}
                      >
                        {option}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {newReminder.repeat === "Custom" && (
              <div className="reminder-modal-field">
                <label className="reminder-modal-label">SELECT DAYS</label>
                <div style={{ display: "flex", gap: "8px", justifyContent: "space-between", marginTop: "4px" }}>
                  {weekDays.map(day => {
                    const isSelected = newReminder.custom_days.includes(day.value);
                    return (
                      <div
                        key={day.value}
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "50%",
                          border: isSelected ? "transparent" : "1px solid var(--border-glass)",
                          background: isSelected ? "var(--gradient-primary)" : "var(--bg-primary)",
                          color: isSelected ? "white" : "var(--text-secondary)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          fontSize: "14px",
                          fontWeight: 600,
                        }}
                        onClick={() => {
                          if (isSelected) {
                            setNewReminder({ ...newReminder, custom_days: newReminder.custom_days.filter(d => d !== day.value) });
                          } else {
                            setNewReminder({ ...newReminder, custom_days: [...newReminder.custom_days, day.value] });
                          }
                        }}
                      >
                        {day.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="reminder-modal-footer">
              <button className="reminder-modal-cancel" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="reminder-modal-create" onClick={handleCreateReminder}>
                Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
