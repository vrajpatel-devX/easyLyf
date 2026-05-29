"use client";
import "./mobile-view.css";

import { CSSProperties } from "react";

interface Milestone {
  text: string;
  completed: boolean;
}

interface Goal {
  id: number;
  title: string;
  category: string;
  progress: number;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  color: string;
  milestones: Milestone[];
  milestoneGroups?: { id: number; title: string; tasks: { id: number; text: string; completed: boolean }[] }[];
}

interface GoalCardProps {
  goal: Goal;
  onClick?: () => void;
}

export default function GoalCard({ goal, onClick }: GoalCardProps) {
  const calculateProgress = () => {
    if (goal.milestoneGroups && goal.milestoneGroups.length > 0) {
      const completed = goal.milestoneGroups.filter(g => g.status === "Completed").length;
      return Math.round((completed / goal.milestoneGroups.length) * 100);
    }
    return goal.progress || 0;
  };
  const actualProgress = calculateProgress();

  const styles: { [key: string]: CSSProperties } = {
    card: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "28px",
      padding: "24px",
      display: "flex",
      flexDirection: "column",
      gap: "20px",
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      position: "relative",
      overflow: "hidden",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    progressCircle: {
      position: "relative",
      width: "60px",
      height: "60px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    svg: {
      transform: "rotate(-90deg)",
      width: "60px",
      height: "60px",
    },
    circleBg: {
      fill: "none",
      stroke: "rgba(255, 255, 255, 0.05)",
      strokeWidth: "4",
    },
    circleFg: {
      fill: "none",
      stroke: goal.color,
      strokeWidth: "4",
      strokeDasharray: "175.9", // 2 * PI * 28
      strokeDashoffset: (175.9 * (100 - actualProgress)) / 100,
      strokeLinecap: "round",
      transition: "stroke-dashoffset 1s ease-in-out",
    },
    percentText: {
      position: "absolute",
      fontSize: "12px",
      fontWeight: 700,
      color: "white",
    },
    priority: {
      padding: "4px 10px",
      borderRadius: "8px",
      fontSize: "10px",
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      background: goal.priority === "High" ? "rgba(239, 68, 68, 0.1)" : "rgba(245, 158, 11, 0.1)",
      color: goal.priority === "High" ? "#ef4444" : "#f59e0b",
    },
    milestones: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    },
    milestone: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      fontSize: "13px",
      color: "var(--text-secondary)",
    },
    footer: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: "auto",
      paddingTop: "16px",
      borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    }
  };

  return (
    <div style={{ ...styles.card, cursor: "pointer" }} className="goal-card-hover goal-card" onClick={onClick}>
      <div style={styles.header}>
        <div>
          <span style={{ fontSize: "10px", fontWeight: 700, color: goal.color, textTransform: "uppercase", letterSpacing: "1px" }} className="goal-card-category">{goal.category}</span>
          <h3 style={{ fontSize: "18px", fontWeight: 600, color: "white", margin: "4px 0" }} className="goal-card-title">{goal.title}</h3>
        </div>
        <div style={styles.progressCircle} className="goal-card-progress-circle">
          <svg style={styles.svg} className="goal-card-progress-svg" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="28" style={styles.circleBg} />
            <circle cx="30" cy="30" r="28" style={styles.circleFg} />
          </svg>
          <span style={styles.percentText} className="goal-card-progress-text">{actualProgress}%</span>
        </div>
      </div>

      <div style={styles.milestones}>
        {(goal.milestoneGroups && goal.milestoneGroups.length > 0) ? (
          goal.milestoneGroups.slice(0, 3).map((group, i) => (
            <div key={i} style={styles.milestone}>
              <div style={{ 
                width: "16px", 
                height: "16px", 
                borderRadius: "4px", 
                border: `1px solid ${group.status === "Completed" ? goal.color : "rgba(255, 255, 255, 0.2)"}`,
                background: group.status === "Completed" ? goal.color : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                {group.status === "Completed" && <span style={{ color: "white", fontSize: "10px" }}>✓</span>}
              </div>
              <span style={{ textDecoration: "none", opacity: group.status === "Completed" ? 0.5 : 1 }} className="goal-card-milestone-text">
                {group.title}
              </span>
            </div>
          ))
        ) : (
          goal.milestones?.slice(0, 3).map((m: any, i: number) => (
            <div key={i} style={styles.milestone}>
              <div style={{ 
                width: "16px", 
                height: "16px", 
                borderRadius: "4px", 
                border: `1px solid ${m.completed ? goal.color : "rgba(255, 255, 255, 0.2)"}`,
                background: m.completed ? goal.color : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                {m.completed && <span style={{ color: "white", fontSize: "10px" }}>✓</span>}
              </div>
              <span style={{ textDecoration: "none", opacity: m.completed ? 0.5 : 1 }} className="goal-card-milestone-text">{m.text}</span>
            </div>
          ))
        )}
      </div>

      <div style={styles.footer} className="goal-card-footer">
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }} className="goal-card-deadline-label">Deadline</span>
          <span style={{ fontSize: "13px", color: "white", fontWeight: 500 }} className="goal-card-deadline-value">{goal.dueDate}</span>
        </div>
        <span style={styles.priority} className="goal-card-priority">{goal.priority}</span>
      </div>
    </div>
  );
}
