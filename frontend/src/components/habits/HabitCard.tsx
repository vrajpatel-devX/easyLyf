"use client";

import "./mobile-view.css";

import { useState, CSSProperties } from "react";

interface Habit {
  id: number;
  name: string;
  category: string;
  color: string;
  progress: boolean[];
  streak: number;
}

interface HabitCardProps {
  habit: Habit;
  days: string[];
  toggleDay: (habitId: number, dayIndex: number) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: number) => void;
  onView: (habit: Habit) => void;
}

export default function HabitCard({ habit, days, toggleDay, onEdit, onDelete, onView }: HabitCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const styles: { [key: string]: CSSProperties } = {
    habitCard: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "20px",
      padding: "24px",
      display: "grid",
      gridTemplateColumns: "1fr 2.8fr 0.6fr",
      alignItems: "center",
      gap: "24px",
      transition: "all 0.3s ease",
    },
    habitInfo: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    habitName: {
      fontSize: "17px",
      fontWeight: 600,
      color: "white",
      margin: 0,
    },
    habitCat: {
      fontSize: "11px",
      color: "var(--text-muted)",
      padding: "3px 10px",
      background: "rgba(255, 255, 255, 0.04)",
      borderRadius: "var(--radius-full)",
      width: "fit-content",
    },
    progressGrid: {
      display: "flex",
      gap: "10px",
      justifyContent: "space-between",
    },
    dayColumn: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "6px",
    },
    dayLabel: {
      fontSize: "10px",
      color: "var(--text-muted)",
      textTransform: "uppercase",
      fontWeight: 600,
    },
    dayCircle: {
      width: "32px",
      height: "32px",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.2s ease",
    },
    streakWrapper: {
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      gap: "32px",
      paddingRight: "4px",
    },
    streakInfo: {
      textAlign: "right",
    },
    streakValue: {
      fontSize: "18px",
      fontWeight: 700,
      color: "var(--accent-orange)",
    },
    streakLabel: {
      fontSize: "10px",
      color: "var(--text-muted)",
    },
    menuContainer: {
      position: "relative",
    },
    menuBtn: {
      background: "none",
      border: "none",
      borderRadius: "10px",
      width: "32px",
      height: "32px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "var(--text-secondary)",
      cursor: "pointer",
      transition: "all 0.2s ease",
      fontSize: "18px",
      paddingBottom: "4px", // to center the dots slightly better
    },
    dropdown: {
      position: "absolute",
      top: "100%",
      right: 0,
      marginTop: "8px",
      background: "#111111",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "8px",
      zIndex: 100,
      minWidth: "140px",
      boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
      display: isMenuOpen ? "flex" : "none",
      flexDirection: "column",
      gap: "4px",
    },
    menuItem: {
      padding: "8px 12px",
      borderRadius: "8px",
      fontSize: "13px",
      color: "var(--text-secondary)",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      transition: "all 0.2s",
      background: "none",
      border: "none",
      width: "100%",
      textAlign: "left",
    }
  };

  return (
    <div style={styles.habitCard} className="habit-card">
      <div style={styles.habitInfo} className="habit-card-info">
        <h3 style={styles.habitName} className="habit-card-name">{habit.name}</h3>
        <span style={styles.habitCat} className="habit-card-category">{habit.category}</span>
      </div>

      <div style={styles.progressGrid} className="habit-progress-grid">
        {days.map((day, idx) => {
          const today = new Date();
          const todayDayOfWeek = today.getDay();
          const todayIndex = todayDayOfWeek === 0 ? 6 : todayDayOfWeek - 1;
          const isFutureDay = idx > todayIndex;

          return (
            <div key={day} style={styles.dayColumn}>
              <span style={styles.dayLabel} className="habit-day-label">{day}</span>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  if (isFutureDay) {
                    alert("You cannot mark future days as complete.");
                    return;
                  }
                  toggleDay(habit.id, idx);
                }}
                style={{
                  ...styles.dayCircle,
                  background: habit.progress[idx] ? habit.color : "rgba(255, 255, 255, 0.05)",
                  border: habit.progress[idx] ? `1px solid ${habit.color}` : "1px solid rgba(255, 255, 255, 0.1)",
                  boxShadow: habit.progress[idx] ? `0 0 12px ${habit.color}40` : "none",
                  opacity: isFutureDay ? 0.3 : 1,
                  cursor: isFutureDay ? "not-allowed" : "pointer",
                }}
                title={isFutureDay ? "Cannot mark future days" : ""}
              >
                {habit.progress[idx] && <span style={{ color: "white", fontSize: "12px" }} className="habit-day-check">✓</span>}
              </div>
            </div>
          );
        })}
      </div>

      <div style={styles.streakWrapper} className="habit-streak-wrapper">
        <div style={styles.streakInfo}>
          <div style={styles.streakValue} className="habit-streak-value">{habit.streak}d</div>
          <div style={styles.streakLabel}>Streak</div>
        </div>
        
        <div style={styles.menuContainer}>
          <button
            style={styles.menuBtn}
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            title="Options"
          >
            ⋮
          </button>

          {isMenuOpen && (
            <>
              <div 
                style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 90 }} 
                onClick={(e) => { e.stopPropagation(); setIsMenuOpen(false); }}
              />
              <div style={styles.dropdown} onClick={e => e.stopPropagation()}>
                <button 
                  style={styles.menuItem} 
                  onClick={() => { onView(habit); setIsMenuOpen(false); }}
                >
                  <span>👁️</span> View Details
                </button>
                <button 
                  style={styles.menuItem} 
                  onClick={() => { onEdit(habit); setIsMenuOpen(false); }}
                >
                  <span>✏️</span> Edit Habit
                </button>
                <div style={{ height: "1px", background: "rgba(255, 255, 255, 0.05)", margin: "4px 0" }} />
                <button 
                  style={{ ...styles.menuItem, color: "#ef4444" }} 
                  onClick={() => { onDelete(habit.id); setIsMenuOpen(false); }}
                >
                  <span>🗑️</span> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
