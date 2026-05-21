"use client";

import { CSSProperties } from "react";

interface HabitStatsProps {
  filteredHabitsCount: number;
  selectedCategory: string;
}

export default function HabitStats({ filteredHabitsCount, selectedCategory }: HabitStatsProps) {
  const styles: { [key: string]: CSSProperties } = {
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "20px",
    },
    statCard: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      padding: "20px",
      borderRadius: "20px",
      display: "flex",
      flexDirection: "column",
      gap: "4px",
      transition: "transform 0.2s ease",
    },
    statValue: {
      fontSize: "24px",
      fontWeight: 700,
      color: "white",
    },
    statLabel: {
      fontSize: "12px",
      color: "var(--text-secondary)",
    },
  };

  return (
    <div style={styles.statsGrid}>
      <div style={styles.statCard}>
        <div style={styles.statValue}>85%</div>
        <div style={styles.statLabel}>Today's Progress</div>
      </div>
      <div style={styles.statCard}>
        <div style={styles.statValue}>12</div>
        <div style={styles.statLabel}>Best Streak</div>
      </div>
      <div style={styles.statCard}>
        <div style={styles.statValue}>{filteredHabitsCount}</div>
        <div style={styles.statLabel}>{selectedCategory} Habits</div>
      </div>
    </div>
  );
}
