"use client";

import { CSSProperties } from "react";

interface TaskSidebarProps {
  filter: string;
  setFilter: (filter: any) => void;
  totalTasks: number;
  pendingCount: number;
  completedCount: number;
}

export default function TaskSidebar({ filter, setFilter, totalTasks, pendingCount, completedCount }: TaskSidebarProps) {
  const styles: { [key: string]: CSSProperties } = {
    sidebar: {
      width: "280px",
      background: "rgba(255, 255, 255, 0.05)",
      backdropFilter: "blur(10px)",
      borderRight: "1px solid rgba(255, 255, 255, 0.1)",
      padding: "32px 24px",
      display: "flex",
      flexDirection: "column",
      gap: "32px",
    },
    sidebarSection: {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    },
    sidebarTitle: {
      fontSize: "12px",
      fontWeight: 700,
      color: "#94a3b8",
      textTransform: "uppercase",
      letterSpacing: "1px",
      marginBottom: "8px",
    },
    navItem: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "12px 16px",
      borderRadius: "16px",
      cursor: "pointer",
      transition: "all 0.2s ease",
      background: "none",
      border: "none",
      color: "#cbd5e1",
      fontSize: "15px",
      fontWeight: 500,
      width: "100%",
      textAlign: "left",
    },
    navItemActive: {
      background: "rgba(255, 255, 255, 0.08)",
      color: "white",
      boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.15)",
    },
    navBadge: {
      fontSize: "11px",
      padding: "2px 8px",
      borderRadius: "8px",
      background: "rgba(255, 255, 255, 0.05)",
      color: "#94a3b8",
    },
    progressBar: {
      height: "4px",
      background: "rgba(255, 255, 255, 0.05)",
      borderRadius: "2px",
      overflow: "hidden",
      marginTop: "8px",
    },
    progressFill: {
      height: "100%",
      background: "linear-gradient(90deg, #6366f1, #a855f7)",
      transition: "width 0.5s ease",
      width: `${totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0}%`,
    }
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.sidebarSection}>
        <h3 style={styles.sidebarTitle}>Navigation</h3>
        <button 
          style={{...styles.navItem, ...(filter === "all" ? styles.navItemActive : {})}}
          onClick={() => setFilter("all")}
        >
          <span>All Tasks</span>
          <span style={styles.navBadge}>{totalTasks}</span>
        </button>
        <button 
          style={{...styles.navItem, ...(filter === "pending" ? styles.navItemActive : {})}}
          onClick={() => setFilter("pending")}
        >
          <span>Pending</span>
          <span style={styles.navBadge}>{pendingCount}</span>
        </button>
        <button 
          style={{...styles.navItem, ...(filter === "completed" ? styles.navItemActive : {})}}
          onClick={() => setFilter("completed")}
        >
          <span>Completed</span>
          <span style={styles.navBadge}>{completedCount}</span>
        </button>
      </div>

      <div style={styles.sidebarSection}>
        <h3 style={styles.sidebarTitle}>Progress</h3>
        <div style={styles.progressBar}>
          <div style={styles.progressFill} />
        </div>
        <p style={{ fontSize: "12px", color: "#94a3b8", marginTop: "4px" }}>
          {totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0}% completed
        </p>
      </div>
    </aside>
  );
}
