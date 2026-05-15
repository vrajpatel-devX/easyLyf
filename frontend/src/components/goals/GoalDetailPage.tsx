"use client";

import { useState, CSSProperties } from "react";

interface MilestoneTask {
  id: number;
  text: string;
  completed: boolean;
}

interface MilestoneGroup {
  id: number;
  title: string;
  status: "Completed" | "In Progress" | "Upcoming";
  tasks: MilestoneTask[];
}

interface Goal {
  id: number;
  title: string;
  description?: string;
  category: string;
  progress: number;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  color: string;
  milestoneGroups: MilestoneGroup[];
  notes?: string;
  updatedAt?: string;
}

interface GoalDetailPageProps {
  goal: Goal;
  onBack: () => void;
  onEdit: () => void;
}

const categoryIcons: { [key: string]: string } = {
  "Personal": "👤",
  "Skill": "🎓",
  "Health": "🏃",
  "Work": "💼",
  "Personal Goal": "👤",
  "Skill Goal": "🎓",
  "Health Goal": "🏃",
  "Work Goal": "💼",
};

export default function GoalDetailPage({ goal, onBack, onEdit }: GoalDetailPageProps) {
  const styles: { [key: string]: CSSProperties } = {
    overlay: {
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "var(--bg-primary)",
      zIndex: 100,
      padding: "24px 32px",
      display: "flex",
      flexDirection: "column",
      gap: "32px",
      overflowY: "hidden",
      boxSizing: "border-box",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "8px",
    },
    backBtn: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      background: "none",
      border: "none",
      color: "var(--text-secondary)",
      fontSize: "14px",
      cursor: "pointer",
      padding: 0,
    },
    editBtn: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid var(--border-glass)",
      borderRadius: "12px",
      padding: "8px 16px",
      color: "white",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
    },
    heroCard: {
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "32px",
      padding: "48px",
      display: "flex",
      flexDirection: "column",
      gap: "48px",
      position: "relative",
      overflow: "visible", // Changed from hidden to see if it helps
      boxSizing: "border-box",
    },
    heroContent: {
      display: "flex",
      gap: "32px",
      alignItems: "center",
    },
    iconCircle: {
      width: "120px",
      height: "120px",
      borderRadius: "50%",
      background: `radial-gradient(circle, ${goal.color}33 0%, transparent 70%)`,
      border: `2px solid ${goal.color}66`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "48px",
      boxShadow: `0 0 40px ${goal.color}15`,
    },
    heroText: {
      flex: 1,
    },
    goalType: {
      fontSize: "10px",
      fontWeight: 700,
      color: goal.color,
      textTransform: "uppercase",
      letterSpacing: "1.5px",
      marginBottom: "8px",
      display: "block",
    },
    goalTitle: {
      fontSize: "36px",
      fontWeight: 700,
      color: "white",
      margin: "0 0 12px 0",
    },
    goalDesc: {
      fontSize: "16px",
      color: "var(--text-secondary)",
      margin: 0,
      maxWidth: "600px",
    },
    metaGrid: {
      display: "flex",
      gap: "48px",
      marginTop: "12px",
    },
    metaItem: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
    },
    metaIcon: {
      fontSize: "20px",
      color: "var(--text-muted)",
    },
    metaLabel: {
      fontSize: "12px",
      color: "var(--text-muted)",
      display: "block",
      marginBottom: "2px",
    },
    metaValue: {
      fontSize: "14px",
      color: "white",
      fontWeight: 600,
    },
    stepProgress: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "relative",
      padding: "0 20px",
    },
    stepLine: {
      position: "absolute",
      left: "40px",
      right: "40px",
      top: "20px",
      height: "2px",
      background: "rgba(255, 255, 255, 0.1)",
      zIndex: 0,
    },
    stepActiveLine: {
      position: "absolute",
      left: "40px",
      width: "33%", // Calculate based on progress
      top: "20px",
      height: "2px",
      background: goal.color,
      zIndex: 0,
      boxShadow: `0 0 10px ${goal.color}`,
    },
    stepNode: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "12px",
      zIndex: 1,
      width: "80px",
    },
    stepCircle: {
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      background: "var(--bg-secondary)",
      border: "2px solid rgba(255, 255, 255, 0.1)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "14px",
      fontWeight: 700,
      color: "var(--text-muted)",
      transition: "all 0.3s",
    },
    stepCircleActive: {
      background: goal.color,
      borderColor: goal.color,
      color: "white",
      boxShadow: `0 0 20px ${goal.color}66`,
    },
    stepCircleCompleted: {
      background: goal.color,
      borderColor: goal.color,
      color: "white",
    },
    stepLabel: {
      fontSize: "13px",
      fontWeight: 600,
      color: "white",
      textAlign: "center",
    },
    stepSub: {
      fontSize: "11px",
      color: "var(--text-muted)",
      marginTop: "2px",
    },
    section: {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
    },
    milestonesSection: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      minHeight: 0,
    },
    sectionHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    sectionTitle: {
      fontSize: "20px",
      fontWeight: 600,
      color: "white",
      margin: 0,
    },
    addMilestoneBtn: {
      background: "rgba(255, 255, 255, 0.03)",
      border: "1px solid var(--border-glass)",
      borderRadius: "10px",
      padding: "8px 16px",
      color: "var(--accent-blue)",
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
    },
    addSubMilestoneBtn: {
      background: "none",
      border: "none",
      color: "var(--accent-blue)",
      fontSize: "12px",
      fontWeight: 600,
      cursor: "pointer",
      padding: "8px 0",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      opacity: 0.8,
      transition: "opacity 0.2s",
    },
    milestonesGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "20px",
    },
    milestonesScrollArea: {
      flex: 1,
      overflowY: "auto",
      paddingRight: "12px",
      paddingBottom: "40px",
    },
    milestoneCard: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid var(--border-glass)",
      borderRadius: "24px",
      padding: "24px",
      display: "flex",
      flexDirection: "column",
      gap: "20px",
    },
    msHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    msStatus: {
      fontSize: "10px",
      fontWeight: 700,
      padding: "4px 8px",
      borderRadius: "6px",
      textTransform: "uppercase",
    },
    taskList: {
      display: "flex",
      flexDirection: "column",
      gap: "14px",
    },
    taskItem: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      fontSize: "14px",
      color: "white",
    },
    checkbox: {
      width: "18px",
      height: "18px",
      borderRadius: "4px",
      border: "2px solid rgba(255, 255, 255, 0.2)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.2s",
    },
    msFooter: {
      marginTop: "auto",
      paddingTop: "16px",
      borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    },
    msProgressContainer: {
      height: "4px",
      background: "rgba(255, 255, 255, 0.05)",
      borderRadius: "2px",
      marginTop: "8px",
      overflow: "hidden",
    },

  };

  return (
    <div style={styles.overlay} className="custom-scrollbar">
      <header style={styles.header}>
        <button style={styles.backBtn} onClick={onBack}>
          <span>←</span> Back to Goals
        </button>
        <div style={{ display: "flex", gap: "12px" }}>
          <button style={styles.editBtn} onClick={onEdit}>
            <span>✏️</span> Edit Goal
          </button>
          <button style={{ ...styles.editBtn, padding: "8px 10px" }}>⋮</button>
        </div>
      </header>

      {/* Hero Section (Fixed) */}
      <div style={styles.heroCard}>
        <div style={styles.heroContent}>
          <div style={styles.iconCircle}>
            {categoryIcons[goal.category] || categoryIcons[goal.category + " Goal"] || "🎯"}
          </div>
          <div style={styles.heroText}>
            <span style={styles.goalType}>{goal.category} GOAL</span>
            <h1 style={styles.goalTitle}>{goal.title}</h1>
            <p style={styles.goalDesc}>{goal.description || "No description provided."}</p>

            <div style={styles.metaGrid}>
              <div style={styles.metaItem}>
                <span style={styles.metaIcon}>📅</span>
                <div>
                  <span style={styles.metaLabel}>Target Date</span>
                  <span style={styles.metaValue}>{goal.dueDate}</span>
                </div>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.metaIcon}>🚩</span>
                <div>
                  <span style={styles.metaLabel}>Priority</span>
                  <span style={{ ...styles.metaValue, color: goal.priority === "High" ? "#ef4444" : "#f59e0b" }}>{goal.priority}</span>
                </div>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.metaIcon}>📁</span>
                <div>
                  <span style={styles.metaLabel}>Category</span>
                  <span style={styles.metaValue}>{goal.category}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal Step Progress */}
        <div style={styles.stepProgress}>
          <div style={styles.stepLine} />
          <div style={{ ...styles.stepActiveLine, width: `${goal.progress}%` }} />

          {goal.milestoneGroups && goal.milestoneGroups.length > 0 ? (
            goal.milestoneGroups.map((group, idx) => (
              <div key={group.id} style={styles.stepNode}>
                <div style={{
                  ...styles.stepCircle,
                  ...(group.status === "In Progress" ? styles.stepCircleActive : {}),
                  ...(group.status === "Completed" ? styles.stepCircleCompleted : {})
                }}>
                  {group.status === "Completed" ? "✓" : idx + 1}
                </div>
                <div style={styles.stepLabel}>{group.title}</div>
                <div style={{ ...styles.stepSub, color: group.status === "In Progress" ? goal.color : "var(--text-muted)" }}>
                  {group.status}
                </div>
              </div>
            ))
          ) : (
            // Fallback for goals without groups
            [
              { id: 1, label: "Start", sub: "Defined", status: "completed" },
              { id: 2, label: "Progress", sub: `${goal.progress}%`, status: "active" },
              { id: 3, label: "End", sub: "Target", status: "upcoming" }
            ].map((step, idx) => (
              <div key={step.id} style={styles.stepNode}>
                <div style={{
                  ...styles.stepCircle,
                  ...(step.status === "active" ? styles.stepCircleActive : {}),
                  ...(step.status === "completed" ? styles.stepCircleCompleted : {})
                }}>
                  {step.status === "completed" ? "✓" : step.id}
                </div>
                <div style={styles.stepLabel}>{step.label}</div>
                <div style={{ ...step.status === "active" ? goal.color : "var(--text-muted)" }}>{step.sub}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Milestones Section (Scrollable Area) */}
      <section style={styles.milestonesSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Milestones</h2>
          <button style={styles.addMilestoneBtn}>+ Add Milestone</button>
        </div>

        <div style={styles.milestonesScrollArea} className="custom-scrollbar">
          <div style={styles.milestonesGrid}>
            {goal.milestoneGroups && goal.milestoneGroups.length > 0 ? (
              goal.milestoneGroups.map((group, idx) => (
                <div key={group.id} style={styles.milestoneCard}>
                  <div style={styles.msHeader}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span style={{ fontSize: "14px", fontWeight: 700, color: "white" }}>{idx + 1} {group.title}</span>
                    </div>
                    <span style={{
                      ...styles.msStatus,
                      background: group.status === "Completed" ? "rgba(34, 197, 94, 0.1)" : group.status === "In Progress" ? "rgba(59, 130, 246, 0.1)" : "rgba(113, 113, 122, 0.1)",
                      color: group.status === "Completed" ? "#22c55e" : group.status === "In Progress" ? "#3b82f6" : "#71717a"
                    }}>
                      {group.status}
                    </span>
                  </div>

                  <div style={styles.taskList}>
                    {group.tasks.map(task => (
                      <div key={task.id} style={styles.taskItem}>
                        <div style={{
                          ...styles.checkbox,
                          backgroundColor: task.completed ? goal.color : "transparent",
                          borderColor: task.completed ? goal.color : "rgba(255, 255, 255, 0.2)"
                        }}>
                          {task.completed && <span style={{ fontSize: "10px", color: "white" }}>✓</span>}
                        </div>
                        <span style={{ color: task.completed ? "var(--text-muted)" : "white", textDecoration: task.completed ? "line-through" : "none" }}>
                          {task.text}
                        </span>
                      </div>
                    ))}
                    <button style={styles.addSubMilestoneBtn}>+ Add Sub-milestone</button>
                  </div>
                  <div style={styles.msFooter}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--text-muted)" }}>
                      <span>{group.tasks.filter(t => t.completed).length} / {group.tasks.length} completed</span>
                    </div>
                    <div style={styles.msProgressContainer}>
                      <div style={{
                        height: "100%",
                        background: group.status === "Completed" ? "#22c55e" : goal.color,
                        width: `${(group.tasks.filter(t => t.completed).length / group.tasks.length) * 100}%`,
                        boxShadow: `0 0 10px ${goal.color}33`
                      }} />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ ...styles.milestoneCard, gridColumn: "span 3" }}>
                <div style={styles.msHeader}>
                  <span style={{ fontSize: "14px", fontWeight: 700, color: "white" }}>Current Milestones</span>
                </div>
                <div style={styles.taskList}>
                  {(goal as any).milestones?.map((m: any, i: number) => (
                    <div key={i} style={styles.taskItem}>
                      <div style={{
                        ...styles.checkbox,
                        backgroundColor: m.completed ? goal.color : "transparent",
                        borderColor: m.completed ? goal.color : "rgba(255, 255, 255, 0.2)"
                      }}>
                        {m.completed && <span style={{ fontSize: "10px", color: "white" }}>✓</span>}
                      </div>
                      <span style={{ color: m.completed ? "var(--text-muted)" : "white", textDecoration: m.completed ? "line-through" : "none" }}>
                        {m.text}
                      </span>
                    </div>
                  ))}
                  <button style={styles.addSubMilestoneBtn}>+ Add Sub-milestone</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>


    </div>
  );
}
