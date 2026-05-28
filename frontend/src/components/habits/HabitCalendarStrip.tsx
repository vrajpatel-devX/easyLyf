"use client";

import "./mobile-view.css";

import { CSSProperties } from "react";

export default function HabitCalendarStrip() {
  // Generate dates for the current week
  const today = new Date();
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - today.getDay() + i + 1); // Start from Monday
    return {
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }), // MON, TUE...
      date: d.getDate(),
      isToday: d.toDateString() === today.toDateString()
    };
  });

  const styles: { [key: string]: CSSProperties } = {
    container: {
      background: "transparent",
      borderRadius: "20px",
      padding: "0 24px 8px 24px",
      display: "grid",
      gridTemplateColumns: "1fr 2.8fr 0.6fr",
      alignItems: "center",
      gap: "24px",
    },
    titleSection: {
      display: "flex",
      flexDirection: "column",
    },
    monthTitle: {
      fontSize: "16px",
      fontWeight: 700,
      color: "white",
      margin: 0,
      opacity: 0.8,
    },
    datesGrid: {
      display: "flex",
      gap: "10px",
      justifyContent: "space-between",
    },
    dateItem: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "8px",
      width: "32px",
    },
    dayName: {
      fontSize: "11px",
      fontWeight: 600,
      color: "var(--text-muted)",
      textTransform: "uppercase",
    },
    dateCircle: {
      width: "32px",
      height: "32px",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "14px",
      fontWeight: 600,
      transition: "all 0.2s ease",
    },
    activeCircle: {
      background: "var(--gradient-primary)",
      color: "white",
      boxShadow: "0 0 15px rgba(99, 102, 241, 0.4)",
    },
    inactiveCircle: {
      color: "var(--text-secondary)",
    }
  };

  return (
    <div style={styles.container} className="habit-calendar-strip">
      <div style={styles.titleSection}>
        <h2 style={styles.monthTitle} className="habit-calendar-month-title">This Week</h2>
      </div>

      <div style={styles.datesGrid} className="habit-calendar-dates-grid">
        {weekDates.map((d, idx) => (
          <div key={idx} style={styles.dateItem}>
            <span style={styles.dayName} className="habit-calendar-day-name">{d.dayName}</span>
            <div style={{
              ...styles.dateCircle,
              ...(d.isToday ? styles.activeCircle : styles.inactiveCircle)
            }}>
              {d.date}
            </div>
          </div>
        ))}
      </div>

      <div style={{ textAlign: "right" }}>
        <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase" }} className="habit-calendar-stats-label">Stats</span>
      </div>
    </div>
  );
}
