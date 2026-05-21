"use client";

import { useState, useEffect, useCallback, CSSProperties } from "react";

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
      const res = await fetch(`${API_BASE}/api/reminders/`);
      if (res.ok) {
        const data = await res.json();
        setReminders(data);
      }
    } catch (err) {
      console.error("Failed to fetch reminders:", err);
    }
  }, []);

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

  const clearAllReminders = async () => {
    if (!window.confirm("Are you sure you want to delete all reminders? This action cannot be undone.")) {
      return;
    }
    try {
      await fetch(`${API_BASE}/api/reminders/`, { method: "DELETE" });
      fetchReminders();
    } catch (err) {
      console.error("Failed to clear reminders:", err);
    }
  };

  const styles: { [key: string]: CSSProperties } = {
    page: {
      display: "flex",
      height: "100vh",
      background: "#000000",
      color: "white",
      overflow: "hidden",
      fontFamily: "system-ui, -apple-system, sans-serif",
    },
    sidebar: {
      width: "300px",
      background: "rgba(255, 255, 255, 0.02)",
      borderRight: "1px solid rgba(255, 255, 255, 0.05)",
      padding: "40px 24px",
      display: "flex",
      flexDirection: "column",
      gap: "32px",
    },
    mainContent: {
      flex: 1,
      padding: "40px",
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      gap: "32px",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    titleWrapper: {
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    title: {
      fontSize: "32px",
      fontWeight: 800,
      background: "linear-gradient(135deg, #fff 0%, #94a3b8 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      margin: 0,
    },
    subtitle: {
      fontSize: "14px",
      color: "#94a3b8",
    },
    addBtn: {
      padding: "12px 24px",
      borderRadius: "99px",
      background: "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)",
      color: "white",
      border: "none",
      fontWeight: 700,
      fontSize: "14px",
      cursor: "pointer",
      boxShadow: "0 4px 12px rgba(245, 158, 11, 0.3)",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    clearBtn: {
      padding: "12px 24px",
      borderRadius: "99px",
      background: "rgba(239, 68, 68, 0.1)",
      color: "#ef4444",
      border: "1px solid rgba(239, 68, 68, 0.2)",
      fontWeight: 600,
      fontSize: "14px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      transition: "all 0.2s ease",
    },
    filterGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    filterBtn: {
      padding: "12px 16px",
      borderRadius: "12px",
      border: "none",
      background: "transparent",
      color: "#94a3b8",
      textAlign: "left",
      fontSize: "14px",
      fontWeight: 500,
      cursor: "pointer",
      transition: "all 0.2s ease",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    filterBtnActive: {
      background: "rgba(255, 255, 255, 0.05)",
      color: "white",
    },
    reminderList: {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
    },
    card: {
      background: "rgba(255, 255, 255, 0.03)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "20px",
      padding: "24px",
      display: "flex",
      alignItems: "center",
      gap: "20px",
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    },
    iconBox: {
      width: "52px",
      height: "52px",
      borderRadius: "16px",
      background: "rgba(255, 255, 255, 0.05)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "24px",
    },
    cardContent: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    cardTitle: {
      fontSize: "18px",
      fontWeight: 600,
      color: "white",
    },
    cardTime: {
      fontSize: "14px",
      color: "#94a3b8",
      display: "flex",
      alignItems: "center",
      gap: "6px",
    },
    statusBadge: {
      padding: "6px 12px",
      borderRadius: "99px",
      fontSize: "12px",
      fontWeight: 600,
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },
    modalOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0, 0, 0, 0.8)",
      backdropFilter: "blur(8px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    },
    modal: {
      background: "#111111",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "24px",
      padding: "40px",
      width: "100%",
      maxWidth: "500px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
    },
    input: {
      width: "100%",
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "14px 16px",
      color: "white",
      fontSize: "16px",
      outline: "none",
    }
  };

  const pendingCount = reminders.filter(r => r.status === "pending").length;
  const sentCount = reminders.filter(r => r.status === "sent").length;

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div style={{ ...styles.iconBox, width: "40px", height: "40px", fontSize: "18px", background: "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)" }}>⏰</div>
          <h2 style={{ fontSize: "20px", fontWeight: 700, margin: 0 }}>Reminders</h2>
        </div>

        <nav style={styles.filterGroup}>
          <button
            style={{ ...styles.filterBtn, ...(filter === "all" ? styles.filterBtnActive : {}) }}
            onClick={() => setFilter("all")}
          >
            <span>All Reminders</span>
            <span style={{ fontSize: "12px", opacity: 0.6 }}>{reminders.length}</span>
          </button>
          <button
            style={{ ...styles.filterBtn, ...(filter === "pending" ? styles.filterBtnActive : {}) }}
            onClick={() => setFilter("pending")}
          >
            <span>Pending</span>
            <span style={{ fontSize: "12px", opacity: 0.6 }}>{pendingCount}</span>
          </button>
          <button
            style={{ ...styles.filterBtn, ...(filter === "sent" ? styles.filterBtnActive : {}) }}
            onClick={() => setFilter("sent")}
          >
            <span>Sent</span>
            <span style={{ fontSize: "12px", opacity: 0.6 }}>{sentCount}</span>
          </button>
        </nav>

        <div style={{ marginTop: "auto", padding: "24px", background: "rgba(255, 255, 255, 0.03)", borderRadius: "20px", border: "1px solid rgba(255, 255, 255, 0.05)" }}>
          <h4 style={{ margin: "0 0 12px 0", fontSize: "14px", color: "#94a3b8" }}>Quick Stats</h4>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
            <span>Completion</span>
            <span style={{ color: "#10b981" }}>{reminders.length > 0 ? Math.round((sentCount / reminders.length) * 100) : 0}%</span>
          </div>
          <div style={{ height: "4px", background: "rgba(255, 255, 255, 0.05)", borderRadius: "2px", marginTop: "8px", overflow: "hidden" }}>
            <div style={{ height: "100%", background: "#10b981", width: `${reminders.length > 0 ? (sentCount / reminders.length) * 100 : 0}%`, transition: "width 0.5s ease" }} />
          </div>
        </div>
      </aside>

      <main style={styles.mainContent} className="custom-scrollbar">
        <header style={styles.header}>
          <div style={styles.titleWrapper}>
            <h1 style={styles.title}>My Reminders</h1>
            <p style={styles.subtitle}>Never miss a beat with smart alerts.</p>
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            {reminders.length > 0 && (
              <button
                style={styles.clearBtn}
                onClick={clearAllReminders}
                className="hover-danger-bg"
              >
                <span>🗑️</span> Clear All
              </button>
            )}
            <button style={styles.addBtn} onClick={() => setShowModal(true)}>
              <span>+</span> New Reminder
            </button>
          </div>
        </header>

        {(() => {
          const filteredReminders = reminders.filter(r => filter === "all" || r.status === filter);
          if (filteredReminders.length === 0) {
            return (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "400px", color: "#94a3b8", gap: "16px" }}>
                <div style={{ fontSize: "48px" }}>⏰</div>
                <h3 style={{ margin: 0, color: "white" }}>No reminders found</h3>
                <p style={{ margin: 0 }}>
                  {filter === "all" 
                    ? "Set your first reminder to stay on track!" 
                    : `You don't have any ${filter} reminders.`}
                </p>
              </div>
            );
          }
          return (
            <div style={styles.reminderList}>
              {filteredReminders.map((reminder) => (
                <div key={reminder.id} style={styles.card} className="hover-scale">
                  <div style={{ ...styles.iconBox, color: reminder.status === "sent" ? "#10b981" : "#f59e0b" }}>
                    {reminder.status === "sent" ? "🔔" : "⏰"}
                  </div>
                  <div style={styles.cardContent}>
                    <div style={{ ...styles.cardTitle, textDecoration: reminder.status === "sent" ? "line-through" : "none", opacity: reminder.status === "sent" ? 0.5 : 1 }}>
                      {reminder.title}
                    </div>
                    <div style={styles.cardTime}>
                      <span>📅</span> {new Date(reminder.reminder_time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <span style={{
                      ...styles.statusBadge,
                      background: reminder.status === "sent" ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
                      color: reminder.status === "sent" ? "#10b981" : "#f59e0b"
                    }}>
                      {reminder.status}
                    </span>
                    <button
                      style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: "18px", opacity: 0.4, transition: "opacity 0.2s" }}
                      onClick={() => deleteReminder(reminder.id)}
                      onMouseOver={(e) => e.currentTarget.style.opacity = "1"}
                      onMouseOut={(e) => e.currentTarget.style.opacity = "0.4"}
                      className="hover-danger"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </main>

      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: 0, fontSize: "24px", fontWeight: 700 }}>⏰ New Reminder</h2>
            <p style={{ margin: "-16px 0 0 0", color: "#94a3b8", fontSize: "14px" }}>What should we remind you about?</p>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#94a3b8" }}>TITLE</label>
              <input
                style={styles.input}
                placeholder="Remind me to..."
                value={newReminder.title}
                onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                autoFocus
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#94a3b8" }}>TIME & DATE</label>
              <input
                type="datetime-local"
                style={styles.input}
                value={newReminder.reminder_time}
                onChange={(e) => setNewReminder({ ...newReminder, reminder_time: e.target.value })}
              />
            </div>

            <div style={{ display: "flex", gap: "12px", marginTop: "12px" }}>
              <button
                style={{ flex: 1, padding: "14px", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)", background: "transparent", color: "white", fontWeight: 600, cursor: "pointer" }}
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                style={{ flex: 1, padding: "14px", borderRadius: "12px", border: "none", background: "white", color: "black", fontWeight: 700, cursor: "pointer" }}
                onClick={handleCreateReminder}
              >
                Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
        .hover-scale:hover { transform: translateY(-2px); background: rgba(255, 255, 255, 0.05) !important; border-color: rgba(255, 255, 255, 0.1) !important; }
        .hover-danger:hover { color: #ef4444 !important; }
        .hover-danger-bg:hover { background: rgba(239, 68, 68, 0.2) !important; border-color: rgba(239, 68, 68, 0.4) !important; }
      `}</style>
    </div>
  );
}
