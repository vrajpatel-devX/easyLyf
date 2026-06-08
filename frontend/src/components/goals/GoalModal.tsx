"use client";
import "./mobile-view.css";

import { useState, CSSProperties } from "react";

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goal: any) => void;
}

export default function GoalModal({ isOpen, onClose, onSave }: GoalModalProps) {
  const [goalData, setGoalData] = useState({
    title: "",
    category: "Personal",
    priority: "Medium",
    dueDate: new Date().toISOString().split('T')[0],
    color: "#3b82f6",
    milestones: [""]
  });

  if (!isOpen) return null;

  const styles: { [key: string]: CSSProperties } = {
    overlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(0, 0, 0, 0.8)",
      backdropFilter: "blur(8px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    },
    modal: {
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "32px",
      width: "100%",
      maxW: "500px",
      padding: "32px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
      maxWidth: "500px",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    title: {
      fontSize: "24px",
      fontWeight: 700,
      color: "white",
      margin: 0,
    },
    label: {
      display: "block",
      fontSize: "12px",
      fontWeight: 600,
      color: "var(--text-secondary)",
      textTransform: "uppercase",
      letterSpacing: "1px",
      marginBottom: "8px",
    },
    input: {
      width: "100%",
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid var(--border-glass)",
      borderRadius: "12px",
      padding: "12px 16px",
      color: "white",
      fontSize: "14px",
      outline: "none",
    },
    select: {
      width: "100%",
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid var(--border-glass)",
      borderRadius: "12px",
      padding: "12px 16px",
      color: "white",
      fontSize: "14px",
      outline: "none",
      cursor: "pointer",
    },
    milestoneRow: {
      display: "flex",
      gap: "8px",
      marginBottom: "8px",
    },
    addMilestone: {
      background: "none",
      border: "none",
      color: "var(--accent-blue)",
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
      padding: 0,
      marginTop: "4px",
    },
    footer: {
      display: "flex",
      gap: "16px",
      marginTop: "8px",
    },
    saveBtn: {
      flex: 1,
      background: "var(--gradient-primary)",
      color: "white",
      border: "none",
      borderRadius: "14px",
      padding: "14px",
      fontSize: "15px",
      fontWeight: 600,
      cursor: "pointer",
      boxShadow: "var(--shadow-glow)",
    },
    cancelBtn: {
      flex: 1,
      background: "rgba(255, 255, 255, 0.05)",
      color: "var(--text-secondary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "14px",
      padding: "14px",
      fontSize: "15px",
      fontWeight: 600,
      cursor: "pointer",
    }
  };

  const addMilestoneField = () => {
    setGoalData({ ...goalData, milestones: [...goalData.milestones, ""] });
  };

  const updateMilestone = (index: number, value: string) => {
    const newMilestones = [...goalData.milestones];
    newMilestones[index] = value;
    setGoalData({ ...goalData, milestones: newMilestones });
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="goal-modal">
        <header style={styles.header}>
          <h2 style={styles.title} className="goal-modal-title">Create New Goal</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "20px" }}>×</button>
        </header>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <label style={styles.label}>Goal Title</label>
            <input
              style={styles.input}
              className="goal-modal-input"
              placeholder="e.g. Master Next.js 14"
              value={goalData.title}
              onChange={e => setGoalData({ ...goalData, title: e.target.value })}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }} className="goal-modal-form-grid">
            <div>
              <label style={styles.label}>Category</label>
              <select
                style={styles.select}
                value={goalData.category}
                onChange={e => setGoalData({ ...goalData, category: e.target.value })}
              >
                <option value="Personal">Personal</option>
                <option value="Skill">Skill</option>
                <option value="Work">Work</option>
                <option value="Health">Health</option>
              </select>
            </div>
            <div>
              <label style={styles.label}>Priority</label>
              <select
                style={styles.select}
                value={goalData.priority}
                onChange={e => setGoalData({ ...goalData, priority: e.target.value as any })}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label style={styles.label}>Target Deadline</label>
            <input
              type="date"
              style={styles.input}
              value={goalData.dueDate}
              onChange={e => setGoalData({ ...goalData, dueDate: e.target.value })}
            />
          </div>

          <div>
            <label style={styles.label}>Milestones</label>
            {goalData.milestones.map((m, i) => (
              <div key={i} style={styles.milestoneRow}>
                <input
                  style={styles.input}
                  placeholder={`Milestone ${i + 1}`}
                  value={m}
                  onChange={e => updateMilestone(i, e.target.value)}
                />
              </div>
            ))}
            <button style={styles.addMilestone} onClick={addMilestoneField}>+ Add Milestone</button>
          </div>

          <div>
            <label style={styles.label}>Theme Color</label>
            <div style={{ display: "flex", gap: "12px" }}>
              {["#3b82f6", "#8b5cf6", "#ef4444", "#22c55e", "#f59e0b"].map(c => (
                <button
                  key={c}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    backgroundColor: c,
                    border: goalData.color === c ? "2px solid white" : "none",
                    cursor: "pointer",
                    boxShadow: goalData.color === c ? `0 0 10px ${c}` : "none"
                  }}
                  onClick={() => setGoalData({ ...goalData, color: c })}
                />
              ))}
            </div>
          </div>
        </div>

        <footer style={styles.footer} className="goal-modal-footer">
          <button style={styles.cancelBtn} onClick={onClose}>Discard</button>
          <button style={styles.saveBtn} onClick={() => onSave(goalData)}>Launch Goal</button>
        </footer>
      </div>
    </div>
  );
}
