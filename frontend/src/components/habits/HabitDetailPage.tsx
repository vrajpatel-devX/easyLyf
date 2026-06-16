"use client";

import "./mobile-view.css";

import { CSSProperties } from "react";

interface Habit {
  id: number;
  name: string;
  category: string;
  color: string;
  progress: boolean[];
  streak: number;
  completed_dates?: string[];
}

interface HabitDetailPageProps {
  habit: Habit;
  onBack: () => void;
  onEdit: (habit: Habit) => void;
  onDelete: (id: number) => void;
}

export default function HabitDetailPage({ habit, onBack, onEdit, onDelete }: HabitDetailPageProps) {
  const styles: { [key: string]: CSSProperties } = {
    overlay: {
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "#000000",
      zIndex: 100,
      padding: "24px",
      display: "flex",
      flexDirection: "column",
      gap: "18px",
      overflowY: "auto",
    },
    header: {
      display: "flex",
      alignItems: "center",
      gap: "20px",
    },
    backBtn: {
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "10px 16px",
      color: "white",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: 600,
    },
    actionBtn: {
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "8px 16px",
      color: "white",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: 600,
      display: "flex",
      alignItems: "center",
      gap: "8px",
      transition: "all 0.2s ease"
    },
    title: {
      fontSize: "28px",
      fontWeight: 700,
      color: "white",
      margin: 0,
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(4, 1fr)",
      gap: "20px",
    },
    statCard: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      padding: "20px",
      borderRadius: "22px",
      display: "flex",
      flexDirection: "column",
      gap: "6px",
    },
    statValue: {
      fontSize: "24px",
      fontWeight: 700,
      color: "white",
    },
    statLabel: {
      fontSize: "13px",
      color: "var(--text-secondary)",
    },
    mainSection: {
      display: "flex",
      flexDirection: "column",
      gap: "18px",
      flex: 1,
    },
    calendarCard: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "24px",
      padding: "18px",
      display: "flex",
      flexDirection: "column",
      gap: "14px",
    },
    cardTitle: {
      fontSize: "18px",
      fontWeight: 600,
      color: "white",
      margin: 0,
    },
    heatmap: {
      display: "grid",
      gridTemplateColumns: "repeat(53, 1fr)",
      gap: "4px",
      padding: "10px",
      background: "rgba(0, 0, 0, 0.2)",
      borderRadius: "12px",
      overflowX: "auto",
    },
    heatBox: {
      width: "11px",
      height: "11px",
      borderRadius: "2px",
      background: "rgba(255, 255, 255, 0.02)",
    },
  };

  return (
    <div style={styles.overlay} className="custom-scrollbar habit-detail-overlay">
      <header style={{ ...styles.header, display: "flex", justifyContent: "space-between", alignItems: "center" }} className="habit-detail-header">
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <button style={styles.backBtn} onClick={onBack} className="habit-detail-back-btn">← Back</button>
          <div>
            <h1 style={styles.title} className="habit-detail-title">{habit.name}</h1>
            <span style={{ color: habit.color, fontSize: "14px", fontWeight: 600 }}>{habit.category}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <button 
            style={{ ...styles.actionBtn, background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.2)" }} 
            onClick={() => onDelete(habit.id)}
          >
            🗑️ Delete Habit
          </button>
          <button 
            style={styles.actionBtn} 
            onClick={() => onEdit(habit)}
          >
            ✏️ Edit Habit
          </button>
          <button style={{ ...styles.actionBtn, padding: "8px 12px" }}>
            ⋮
          </button>
        </div>
      </header>

      <div style={styles.statsGrid} className="habit-detail-stats-grid">
        <div style={styles.statCard} className="habit-detail-stat-card">
          <div style={styles.statValue} className="habit-detail-stat-value">{habit.streak}</div>
          <div style={styles.statLabel} className="habit-detail-stat-label">Current Streak</div>
        </div>
        <div style={styles.statCard} className="habit-detail-stat-card">
          <div style={styles.statValue} className="habit-detail-stat-value">{Math.round((habit.progress.filter(Boolean).length / 7) * 100)}%</div>
          <div style={styles.statLabel} className="habit-detail-stat-label">Completion Rate</div>
        </div>
        <div style={styles.statCard} className="habit-detail-stat-card">
          <div style={styles.statValue} className="habit-detail-stat-value">{habit.progress.filter(Boolean).length}</div>
          <div style={styles.statLabel} className="habit-detail-stat-label">Total Completed</div>
        </div>
        <div style={styles.statCard} className="habit-detail-stat-card">
          <div style={styles.statValue} className="habit-detail-stat-value">{habit.streak}d</div>
          <div style={styles.statLabel} className="habit-detail-stat-label">Best Streak</div>
        </div>
      </div>

      <div style={styles.mainSection}>
        <div style={styles.calendarCard} className="habit-detail-calendar-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={styles.cardTitle} className="habit-detail-card-title">Yearly Activity Heatmap</h3>
            <select style={{ background: "rgba(255, 255, 255, 0.05)", border: "1px solid var(--border-glass)", borderRadius: "10px", padding: "6px 12px", color: "white", fontSize: "12px", outline: "none" }}>
              <option>2026</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: "12px", width: "100%", overflowX: "auto", paddingBottom: "10px" }} className="custom-scrollbar-horizontal habit-detail-heatmap-scroll">
            {/* Left side day labels */}
            <div style={{ 
              display: "flex", 
              flexDirection: "column", 
              gap: "4px", 
              paddingTop: "28px", 
              fontSize: "9px",
              color: "var(--text-muted)",
              fontWeight: 600,
              textAlign: "right",
              minWidth: "25px"
            }}>
              <div style={{ height: "11px", display: "flex", alignItems: "center", justifyContent: "flex-end" }}>SUN</div>
              <div style={{ height: "11px", display: "flex", alignItems: "center", justifyContent: "flex-end" }}></div>
              <div style={{ height: "11px", display: "flex", alignItems: "center", justifyContent: "flex-end" }}>TUE</div>
              <div style={{ height: "11px", display: "flex", alignItems: "center", justifyContent: "flex-end" }}></div>
              <div style={{ height: "11px", display: "flex", alignItems: "center", justifyContent: "flex-end" }}>THU</div>
              <div style={{ height: "11px", display: "flex", alignItems: "center", justifyContent: "flex-end" }}></div>
              <div style={{ height: "11px", display: "flex", alignItems: "center", justifyContent: "flex-end" }}>SAT</div>
            </div>

            <div style={{ display: "flex", gap: "16px" }}>
              {(() => {
                const year = new Date().getFullYear();
                const monthsList = [
                  { name: "JAN", index: 0 },
                  { name: "FEB", index: 1 },
                  { name: "MAR", index: 2 },
                  { name: "APR", index: 3 },
                  { name: "MAY", index: 4 },
                  { name: "JUN", index: 5 },
                  { name: "JUL", index: 6 },
                  { name: "AUG", index: 7 },
                  { name: "SEP", index: 8 },
                  { name: "OCT", index: 9 },
                  { name: "NOV", index: 10 },
                  { name: "DEC", index: 11 }
                ];

                return monthsList.map((month) => {
                  const startDate = new Date(year, month.index, 1);
                  const startDay = startDate.getDay();
                  const daysToRollBack = startDay; // Roll back to nearest Sunday
                  startDate.setDate(startDate.getDate() - daysToRollBack);

                  const endDate = new Date(year, month.index + 1, 0);
                  const endDay = endDate.getDay();
                  const daysToRollForward = 6 - endDay; // Roll forward to nearest Saturday
                  endDate.setDate(endDate.getDate() + daysToRollForward);

                  const daysInGrid: Date[] = [];
                  const curr = new Date(startDate);
                  while (curr <= endDate) {
                    daysInGrid.push(new Date(curr));
                    curr.setDate(curr.getDate() + 1);
                  }

                  const weeksCount = Math.ceil(daysInGrid.length / 7);

                  return (
                    <div key={month.name} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <span style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 600 }}>{month.name}</span>
                      <div style={{ 
                        display: "grid", 
                        gridTemplateColumns: `repeat(${weeksCount}, 1fr)`, 
                        gridTemplateRows: "repeat(7, 1fr)",
                        gridAutoFlow: "column",
                        gap: "4px",
                        background: "rgba(255, 255, 255, 0.01)",
                        padding: "8px",
                        borderRadius: "8px"
                      }}>
                        {daysInGrid.map((dateForBox, i) => {
                          const dateString = new Date(dateForBox.getTime() - (dateForBox.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
                          const isCompleted = habit.completed_dates && habit.completed_dates.includes(dateString);
                          const isFuture = dateForBox > new Date();
                          const isCurrentMonth = dateForBox.getMonth() === month.index;

                          return (
                            <div 
                              key={i} 
                              style={{ 
                                ...styles.heatBox, 
                                background: isCompleted ? habit.color : "rgba(255, 255, 255, 0.05)",
                                opacity: !isCurrentMonth ? 0 : 1,
                                boxShadow: isCompleted && isCurrentMonth ? `0 0 8px ${habit.color}60` : "none"
                              }} 
                              title={`${dateString}${isCompleted ? ' (Completed)' : ''}`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }} className="habit-detail-charts-grid">
          {/* Monthly Progress Bar Chart */}
          <div style={{ ...styles.calendarCard, background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.05)" }} className="habit-detail-calendar-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div>
                <h3 style={styles.cardTitle} className="habit-detail-card-title">Monthly Progress</h3>
                <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "4px 0 0 0" }}>Activity breakdown by month</p>
              </div>
              <select style={{ background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "10px", padding: "6px 12px", color: "white", fontSize: "12px", outline: "none" }}>
                <option>2026</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: "16px", alignItems: "flex-end", height: "240px", padding: "0 4px" }}>
              {/* Y-Axis Labels */}
              <div style={{ 
                display: "flex", 
                flexDirection: "column-reverse", 
                justifyContent: "space-between", 
                height: "180px", 
                paddingBottom: "22px", // Align with months row
                fontSize: "10px", 
                color: "var(--text-muted)",
                fontWeight: 600,
                textAlign: "right",
                width: "30px",
                marginBottom: "26px" // Space for month labels
              }}>
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", height: "240px", flex: 1, gap: "6px", position: "relative" }}>
                {/* Horizontal Grid Lines */}
                {[0, 25, 50, 75, 100].map(p => (
                  <div key={p} style={{ 
                    position: "absolute", 
                    bottom: `${(p / 100) * 180 + 26}px`, 
                    left: 0, 
                    right: 0, 
                    height: "1px", 
                    background: "rgba(255, 255, 255, 0.03)",
                    zIndex: 0
                  }} />
                ))}

                {[
                  "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
                ].map((monthName, index) => {
                  const currentMonth = new Date().getMonth();
                  // Only set progress for the current month based on the current week's average
                  const p = index === currentMonth 
                    ? Math.round((habit.progress.filter(Boolean).length / 7) * 100)
                    : 0;
                  return { m: monthName, p };
                }).map(item => (
                  <div key={item.m} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", flex: 1, zIndex: 1 }}>
                    <div style={{ 
                      position: "relative", 
                      width: "100%", 
                      maxWidth: "20px",
                      height: "180px", 
                      background: "rgba(255, 255, 255, 0.02)", 
                      borderRadius: "2px", 
                      border: "1px solid rgba(255, 255, 255, 0.05)",
                      overflow: "visible" 
                    }}>
                      {item.p > 0 && (
                        <div style={{ 
                          position: "absolute", 
                          bottom: 0, 
                          width: "100%", 
                          height: `${item.p}%`, 
                          background: `linear-gradient(180deg, ${habit.color} 0%, ${habit.color}aa 100%)`,
                          borderRadius: "2px",
                          boxShadow: `0 4px 15px ${habit.color}33`,
                          transition: "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
                          display: "flex",
                          justifyContent: "center"
                        }}>
                          <span style={{ 
                            position: "absolute", 
                            top: "-24px", 
                            fontSize: "10px", 
                            color: "white", 
                            fontWeight: 700,
                            opacity: 0.9,
                            background: "rgba(255,255,255,0.1)",
                            padding: "1px 5px",
                            borderRadius: "4px",
                            backdropFilter: "blur(4px)"
                          }}>{item.p}%</span>
                        </div>
                      )}
                      {item.p === 0 && (
                        <div style={{ 
                          position: "absolute", 
                          bottom: 0, 
                          width: "100%", 
                          height: "2px", 
                          background: "rgba(255, 255, 255, 0.05)",
                          borderRadius: "0px"
                        }} />
                      )}
                    </div>
                    <span 
                      className="habit-bar-month-label"
                      data-short={item.m.toUpperCase().charAt(0)}
                      style={{ 
                        fontSize: "10px", 
                        color: item.p > 0 ? "white" : "var(--text-muted)", 
                        fontWeight: item.p > 0 ? 600 : 400,
                        letterSpacing: "0.3px"
                      }}
                    >{item.m.toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Week Overview */}
          <div style={styles.calendarCard} className="habit-detail-calendar-card">
            <h3 style={styles.cardTitle} className="habit-detail-card-title">Week Overview</h3>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
                <div key={day} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                  <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{day}</span>
                  <div style={{ 
                    width: "34px", 
                    height: "34px", 
                    borderRadius: "50%", 
                    background: habit.progress[i] ? habit.color : "rgba(255, 255, 255, 0.03)",
                    border: `2px solid ${habit.progress[i] ? habit.color : "rgba(255, 255, 255, 0.1)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontSize: "13px",
                    boxShadow: habit.progress[i] ? `0 0 12px ${habit.color}44` : "none"
                  }}>
                    {habit.progress[i] ? "✓" : "✕"}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ 
              marginTop: "auto", 
              background: "rgba(255, 255, 255, 0.03)", 
              padding: "10px", 
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              gap: "12px"
            }}>
              <span style={{ fontSize: "20px" }}>⭐</span>
              <p style={{ margin: 0, fontSize: "14px", color: "white" }}>
                Great! You completed <span style={{ color: habit.color, fontWeight: 700 }}>{habit.progress.filter(Boolean).length} out of 7</span> days this week.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
