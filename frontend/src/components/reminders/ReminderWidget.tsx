"use client";

import { CSSProperties } from "react";

interface Reminder {
  id: number;
  title: string;
  reminder_time: string;
  status: string;
}

interface ReminderWidgetProps {
  reminders: Reminder[];
}

export default function ReminderWidget({ reminders }: ReminderWidgetProps) {
  if (!reminders || reminders.length === 0) return null;

  const styles: { [key: string]: CSSProperties } = {
    container: {
      background: "rgba(255, 255, 255, 0.03)",
      backdropFilter: "blur(10px)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "20px",
      padding: "20px",
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      width: "100%",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "4px",
    },
    title: {
      fontSize: "16px",
      fontWeight: 700,
      margin: 0,
      display: "flex",
      alignItems: "center",
      gap: "8px",
      color: "white",
    },
    count: {
      background: "rgba(245, 158, 11, 0.2)",
      color: "#f59e0b",
      padding: "2px 10px",
      borderRadius: "99px",
      fontSize: "12px",
      fontWeight: 600,
    },
    list: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    },
    item: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "10px",
      background: "rgba(255, 255, 255, 0.02)",
      borderRadius: "12px",
      transition: "background 0.2s ease",
    },
    icon: {
      fontSize: "16px",
      color: "#f59e0b",
    },
    content: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      gap: "2px",
    },
    itemTitle: {
      fontSize: "14px",
      fontWeight: 500,
      color: "white",
    },
    itemTime: {
      fontSize: "11px",
      color: "#94a3b8",
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}><span>⏰</span> Reminders</h3>
        <span style={styles.count}>{reminders.length}</span>
      </div>
      <div style={styles.list}>
        {reminders.slice(0, 3).map((reminder) => (
          <div key={reminder.id} style={styles.item}>
            <div style={styles.icon}>{reminder.status === "sent" ? "🔔" : "⏰"}</div>
            <div style={styles.content}>
              <span style={styles.itemTitle}>{reminder.title}</span>
              <span style={styles.itemTime}>
                {new Date(reminder.reminder_time).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
