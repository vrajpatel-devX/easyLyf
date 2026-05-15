"use client";

import { CSSProperties } from "react";

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
}

interface TaskCardProps {
  task: Task;
  onToggle: (task: Task) => void;
  onDelete: (id: number) => void;
}

export default function TaskCard({ task, onToggle, onDelete }: TaskCardProps) {
  const getPriorityStyle = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high": return { color: "#ef4444", background: "rgba(239, 68, 68, 0.1)" };
      case "medium": return { color: "#3b82f6", background: "rgba(59, 130, 246, 0.1)" };
      case "low": return { color: "#22c55e", background: "rgba(34, 197, 94, 0.1)" };
      default: return { color: "#94a3b8", background: "rgba(255, 255, 255, 0.05)" };
    }
  };

  const styles: { [key: string]: CSSProperties } = {
    taskCard: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "24px",
      padding: "20px 24px",
      display: "flex",
      alignItems: "center",
      gap: "20px",
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    },
    checkbox: {
      width: "24px",
      height: "24px",
      borderRadius: "8px",
      border: "2px solid rgba(255, 255, 255, 0.1)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.2s ease",
      background: task.status === "completed" ? "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)" : "none",
      borderColor: task.status === "completed" ? "transparent" : "rgba(255, 255, 255, 0.1)",
      padding: 0,
    },
    taskInfo: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    taskTitle: {
      fontSize: "16px",
      fontWeight: 600,
      color: task.status === "completed" ? "#94a3b8" : "white",
      textDecoration: task.status === "completed" ? "line-through" : "none",
      transition: "all 0.2s ease",
    },
    taskDesc: {
      fontSize: "13px",
      color: "#94a3b8",
    },
    taskMeta: {
      display: "flex",
      alignItems: "center",
      gap: "16px",
    },
    priorityBadge: {
      fontSize: "10px",
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      padding: "4px 10px",
      borderRadius: "8px",
      ...getPriorityStyle(task.priority)
    },
    deleteBtn: {
      background: "none",
      border: "none",
      color: "rgba(255, 255, 255, 0.2)",
      cursor: "pointer",
      fontSize: "18px",
      padding: "4px",
      transition: "color 0.2s",
    }
  };

  return (
    <div style={styles.taskCard} className="hover-scale">
      <button
        style={styles.checkbox}
        onClick={() => onToggle(task)}
      >
        {task.status === "completed" && <span style={{ color: "white", fontSize: "14px" }}>✓</span>}
      </button>
      <div style={styles.taskInfo}>
        <div style={styles.taskTitle}>
          {task.title}
        </div>
        {task.description && <div style={styles.taskDesc}>{task.description}</div>}
      </div>
      <div style={styles.taskMeta}>
        <span style={styles.priorityBadge}>
          {task.priority}
        </span>
        <button
          style={styles.deleteBtn}
          onClick={() => onDelete(task.id)}
          className="hover-danger"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
