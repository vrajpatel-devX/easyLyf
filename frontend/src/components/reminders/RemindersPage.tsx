"use client";

import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:8000";

interface Reminder {
  id: number;
  title: string;
  description: string | null;
  reminder_time: string;
  status: string;
  created_at: string;
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "sent">("all");
  const [showModal, setShowModal] = useState(false);
  const [newReminder, setNewReminder] = useState({
    title: "",
    description: "",
    reminder_time: "",
  });

  const fetchReminders = useCallback(async () => {
    try {
      const url =
        filter === "all"
          ? `${API_BASE}/api/reminders/`
          : `${API_BASE}/api/reminders/?status=${filter}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setReminders(data);
      }
    } catch (err) {
      console.error("Failed to fetch reminders:", err);
    }
  }, [filter]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  const handleCreateReminder = async () => {
    if (!newReminder.title.trim() || !newReminder.reminder_time) return;
    try {
      const res = await fetch(`${API_BASE}/api/reminders/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReminder),
      });
      if (res.ok) {
        setNewReminder({ title: "", description: "", reminder_time: "" });
        setShowModal(false);
        fetchReminders();
      }
    } catch (err) {
      console.error("Failed to create reminder:", err);
    }
  };

  const deleteReminder = async (id: number) => {
    try {
      await fetch(`${API_BASE}/api/reminders/${id}`, { method: "DELETE" });
      fetchReminders();
    } catch (err) {
      console.error("Failed to delete reminder:", err);
    }
  };

  return (
    <>
      {/* Header */}
      <div className="chat-header">
        <div>
          <h1>My Reminders</h1>
          <div className="greeting">
            {reminders.length} reminder{reminders.length !== 1 ? "s" : ""} total
          </div>
        </div>
        <button className="add-task-btn" onClick={() => setShowModal(true)}>
          ⏰ Add Reminder
        </button>
      </div>

      {/* Reminder List */}
      <div className="tasks-page">
        {/* Filters */}
        <div className="tasks-filter-bar">
          {(["all", "pending", "sent"] as const).map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Reminder Cards */}
        {reminders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⏰</div>
            <h3>No reminders yet</h3>
            <p>
              Set a reminder by clicking the &quot;Add Reminder&quot; button
              or just tell the AI!
            </p>
          </div>
        ) : (
          <div className="task-list">
            {reminders.map((reminder) => (
              <div key={reminder.id} className="task-card">
                <div className="task-icon" style={{ fontSize: '1.2rem', marginRight: '10px' }}>
                  {reminder.status === "sent" ? "🔔" : "⏰"}
                </div>
                <div className="task-info">
                  <div className={`task-title ${reminder.status === "sent" ? "completed" : ""}`}>
                    {reminder.title}
                  </div>
                  <div className="task-desc">
                    {new Date(reminder.reminder_time).toLocaleString()}
                  </div>
                </div>
                <div className="task-meta">
                  <span className={`task-priority ${reminder.status === "sent" ? "low" : "medium"}`}>
                    {reminder.status}
                  </span>
                  <button
                    className="task-delete-btn"
                    onClick={() => deleteReminder(reminder.id)}
                    title="Delete reminder"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Reminder Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>⏰ New Reminder</h2>
            <div className="form-group">
              <label>Title</label>
              <input
                className="form-input"
                placeholder="What should I remind you about?"
                value={newReminder.title}
                onChange={(e) =>
                  setNewReminder({ ...newReminder, title: e.target.value })
                }
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Time</label>
              <input
                type="datetime-local"
                className="form-input"
                value={newReminder.reminder_time}
                onChange={(e) =>
                  setNewReminder({ ...newReminder, reminder_time: e.target.value })
                }
              />
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleCreateReminder}>
                Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
