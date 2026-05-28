"use client";

import { CSSProperties } from "react";

interface NotesStatsProps {
  notesCount: number;
  pinnedCount: number;
}

export default function NotesStats({ notesCount, pinnedCount }: NotesStatsProps) {
  const styles: { [key: string]: CSSProperties } = {
    row: {
      display: "grid",
      gridTemplateColumns: "1.5fr 1fr 1fr",
      gap: "16px",
      marginBottom: "24px",
    },
    card: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "var(--radius-xl)",
      padding: "20px",
      display: "flex",
      alignItems: "center",
      gap: "16px",
    },
    mainCard: {
      background: "rgba(255, 255, 255, 0.04)",
      borderColor: "rgba(255, 255, 255, 0.1)",
    },
    info: {
      display: "flex",
      flexDirection: "column",
    },
    label: {
      fontSize: "14px",
      color: "var(--text-secondary)",
    },
    value: {
      fontSize: "28px",
      fontWeight: 700,
      color: "var(--text-primary)",
    },
    sub: {
      fontSize: "12px",
      color: "var(--accent-purple)",
      fontWeight: 500,
    },
    iconWrapper: {
      width: "44px",
      height: "44px",
      borderRadius: "var(--radius-lg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "20px",
    },
    labelSmall: {
      fontSize: "12px",
      color: "var(--text-secondary)",
    },
    valueSmall: {
      fontSize: "20px",
      fontWeight: 700,
      color: "var(--text-primary)",
    },
  };

  return (
    <div style={styles.row} className="notes-stats-row">
      <div style={{ ...styles.card, ...styles.mainCard }}>
        <div style={styles.info}>
          <span style={styles.label}>All Notes</span>
          <span style={styles.value}>{notesCount}</span>
          <span style={styles.sub}>Total Notes</span>
        </div>
      </div>
      <div style={styles.card}>
        <div style={{ ...styles.iconWrapper, background: "rgba(34, 197, 94, 0.1)", color: "#22c55e" }}>📅</div>
        <div style={styles.info}>
          <span style={styles.labelSmall}>This Week</span>
          <span style={styles.valueSmall}>-</span>
        </div>
      </div>
      <div style={styles.card}>
        <div style={{ ...styles.iconWrapper, background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>📦</div>
        <div style={styles.info}>
          <span style={styles.labelSmall}>Archived</span>
          <span style={styles.valueSmall}>0</span>
        </div>
      </div>
    </div>
  );
}
