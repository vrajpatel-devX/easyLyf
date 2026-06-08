"use client";
import "./mobile-view.css";

import { useState, CSSProperties } from "react";

interface CreateGoalPageProps {
  onClose: () => void;
  onSave: (goal: any) => void;
  metaCategories: any[];
  onEditCategories: () => void;
}

export default function CreateGoalPage({ onClose, onSave, metaCategories, onEditCategories }: CreateGoalPageProps) {
  const [goalData, setGoalData] = useState({
    title: "",
    category: (metaCategories && metaCategories.length > 0) ? metaCategories[0].name : "Personal",
    priority: "Medium",
    dueDate: new Date().toISOString().split('T')[0],
    color: (metaCategories && metaCategories.length > 0) ? metaCategories[0].color : "#8b5cf6",
    milestones: [
      { text: "", completed: false, dueDate: "" }
    ]
  });

  const handleCategoryChange = (catName: string) => {
    const cat = metaCategories.find(c => c.name === catName);
    setGoalData({ 
      ...goalData, 
      category: catName,
      color: cat?.color || goalData.color
    });
  };

  const handleSave = () => {
    // We seamlessly convert the simple flat list into proper Milestone Groups behind the scenes!
    const groups = goalData.milestones
      .filter((m) => m.text.trim() !== "")
      .map((m, idx) => ({
        id: Date.now() + idx,
        title: m.text,
        status: "Upcoming",
        dueDate: m.dueDate,
        tasks: [] // No sub-tasks created here, user adds them in the detail page!
      }));
    
    // Pass the newly mapped groups up to be saved
    onSave({
      ...goalData,
      milestoneGroups: groups
    });
  };

  const styles: { [key: string]: CSSProperties } = {
    page: {
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "#0a0a0c",
      zIndex: 100,
      padding: "40px",
      display: "flex",
      flexDirection: "column",
      gap: "32px",
      overflowY: "auto",
    },
    header: {
      display: "flex",
      alignItems: "center",
      gap: "16px",
    },
    backBtn: {
      width: "40px",
      height: "40px",
      borderRadius: "12px",
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
    },
    content: {
      display: "grid",
      gridTemplateColumns: "1.2fr 0.8fr",
      gap: "40px",
      maxWidth: "1200px",
      margin: "0 auto",
      width: "100%",
    },
    formCard: {
      background: "#16161a",
      borderRadius: "24px",
      padding: "32px",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
    },
    previewCard: {
      background: "#16161a",
      borderRadius: "24px",
      padding: "32px",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      position: "relative",
    },
    label: {
      fontSize: "10px",
      fontWeight: 700,
      color: "#71717a",
      textTransform: "uppercase",
      letterSpacing: "1px",
      marginBottom: "12px",
      display: "block",
    },
    input: {
      width: "100%",
      background: "#0f0f12",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "14px 16px",
      color: "white",
      fontSize: "14px",
      outline: "none",
    },
    select: {
      width: "100%",
      background: "#0f0f12",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "14px 16px",
      color: "white",
      fontSize: "14px",
      outline: "none",
      cursor: "pointer",
      transition: "border-color 0.2s",
    },
    catHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "12px",
    },
    catEditBtn: {
      fontSize: "11px",
      fontWeight: 700,
      color: "var(--accent-blue)",
      background: "none",
      border: "none",
      cursor: "pointer",
      padding: 0,
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },
    milestoneItem: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      background: "#0f0f12",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "12px",
      padding: "12px 16px",
      marginBottom: "8px",
    },
    createBtn: {
      background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
      color: "white",
      border: "none",
      borderRadius: "12px",
      padding: "16px",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
      width: "100%",
    },
    cancelBtn: {
      background: "rgba(255, 255, 255, 0.05)",
      color: "#71717a",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "16px",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
      width: "100%",
    }
  };

  return (
    <div style={styles.page} className="create-goal-page">
      <header style={styles.header}>
        <button style={styles.backBtn} onClick={onClose} className="create-goal-back-btn">←</button>
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: 700, color: "white", margin: 0 }} className="create-goal-title">Create New Goal</h1>
          <p style={{ color: "#71717a", fontSize: "14px", marginTop: "4px" }} className="create-goal-subtitle">Define your goal and set milestones to track progress.</p>
        </div>
      </header>

      <div style={styles.content} className="create-goal-content">
        {/* Left Side: Form */}
        <div style={styles.formCard} className="create-goal-form-card">
          <div>
            <label style={styles.label}>Goal Title</label>
            <div style={{ position: "relative" }}>
              <input
                style={styles.input}
                className="create-goal-input"
                placeholder="e.g. Master Next.js 14"
                value={goalData.title}
                onChange={e => setGoalData({ ...goalData, title: e.target.value })}
              />
              <span style={{ position: "absolute", right: "16px", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>🎯</span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }} className="create-goal-form-grid">
            <div>
              <div style={styles.catHeader}>
                <label style={{ ...styles.label, marginBottom: 0 }}>Category</label>
                <button style={styles.catEditBtn} onClick={onEditCategories}>Edit</button>
              </div>
              <select 
                style={{ ...styles.select, borderColor: goalData.color }} 
                className="create-goal-select" 
                value={goalData.category} 
                onChange={e => handleCategoryChange(e.target.value)}
              >
                {metaCategories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={styles.label}>Priority</label>
              <select style={styles.select} className="create-goal-select" value={goalData.priority} onChange={e => setGoalData({ ...goalData, priority: e.target.value })}>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label style={styles.label}>Target Deadline</label>
            <div style={{ position: "relative" }}>
              <input
                type="date"
                style={styles.input}
                className="create-goal-input"
                value={goalData.dueDate}
                onChange={e => setGoalData({ ...goalData, dueDate: e.target.value })}
              />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <label style={{ ...styles.label, marginBottom: 0 }}>Milestones</label>
              <span style={{ fontSize: "10px", color: "#71717a" }}>{goalData.milestones.length} / 10</span>
            </div>
            {goalData.milestones.map((m, i) => (
              <div key={i} style={styles.milestoneItem} className="create-goal-milestone-item">
                <div style={{ width: "18px", height: "18px", borderRadius: "50%", border: "2px solid #8b5cf6", background: m.completed ? "#8b5cf6" : "transparent", display: "flex", alignItems: "center", justifyItems: "center" }}>
                  {m.completed && <span style={{ color: "white", fontSize: "10px", margin: "auto" }}>✓</span>}
                </div>
                <input
                  style={{ background: "none", border: "none", color: "white", flex: 1, outline: "none", fontSize: "14px" }}
                  placeholder={`Milestone ${i + 1} (e.g. Research & Plan)`}
                  value={m.text}
                  onChange={e => {
                    const newM = [...goalData.milestones];
                    newM[i].text = e.target.value;
                    setGoalData({ ...goalData, milestones: newM });
                  }}
                />
                <input
                  type="date"
                  style={{ background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", color: "#71717a", outline: "none", fontSize: "12px", borderRadius: "8px", padding: "6px 10px", width: "120px", colorScheme: "dark" }}
                  value={m.dueDate || ""}
                  onChange={e => {
                    const newM = [...goalData.milestones];
                    newM[i].dueDate = e.target.value;
                    setGoalData({ ...goalData, milestones: newM });
                  }}
                />
                <button 
                   style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer" }}
                   onClick={() => {
                     const newM = [...goalData.milestones];
                     newM.splice(i, 1);
                     setGoalData({ ...goalData, milestones: newM });
                   }}
                >
                   🗑️
                </button>
              </div>
            ))}
            <button
              style={{ background: "none", border: "none", color: "#8b5cf6", fontSize: "13px", fontWeight: 600, cursor: "pointer", marginTop: "12px" }}
              onClick={() => setGoalData({ ...goalData, milestones: [...goalData.milestones, { text: "", completed: false, dueDate: "" }] })}
            >
              + Add Milestone
            </button>
          </div>

          <div style={{ display: "flex", gap: "16px", marginTop: "20px" }} className="create-goal-btn-group">
            <button style={styles.cancelBtn} className="create-goal-action-btn" onClick={onClose}>Cancel</button>
            <button style={styles.createBtn} className="create-goal-action-btn" onClick={handleSave}>Create Goal</button>
          </div>
        </div>

        {/* Right Side: Preview */}
        <div style={styles.previewCard} className="create-goal-preview-card">
          <h3 style={{ fontSize: "16px", fontWeight: 600, color: "white", marginBottom: "40px", width: "100%" }}>Goal Preview</h3>

          <div style={{
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            background: "rgba(139, 92, 246, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "24px"
          }}>
            <span style={{ fontSize: "32px" }}>🚀</span>
          </div>

          <h2 style={{ fontSize: "24px", fontWeight: 700, color: "white", margin: "0 0 12px 0" }}>{goalData.title || "Master Next.js 14"}</h2>

          <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#71717a" }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: goalData.color }}></span>
              {goalData.category}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#71717a" }}>
              <span style={{ color: "#f59e0b" }}>🚩</span>
              {goalData.priority}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#71717a", marginBottom: "40px" }}>
            <span>📅</span> {new Date(goalData.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </div>

          <div style={{ width: "100%", padding: "0 20px" }}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: "#71717a", textTransform: "uppercase", marginBottom: "20px" }}>Milestones ({goalData.milestones.length})</div>
            <div style={{ position: "relative" }}>
              {/* Vertical Dotted Line */}
              <div style={{ position: "absolute", left: "9px", top: "20px", bottom: "20px", width: "2px", borderLeft: "2px dotted rgba(255, 255, 255, 0.1)" }}></div>

              {goalData.milestones.map((m, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px", position: "relative", zIndex: 1 }}>
                  <div style={{
                    width: "20px",
                    height: "20px",
                    borderRadius: "50%",
                    background: m.completed ? "#8b5cf6" : "#16161a",
                    border: "2px solid #8b5cf6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}>
                    {m.completed && <span style={{ color: "white", fontSize: "10px" }}>✓</span>}
                  </div>
                  <span style={{ fontSize: "14px", color: m.completed ? "#71717a" : "white", textDecoration: m.completed ? "line-through" : "none" }}>{m.text || `Milestone ${i + 1}`}</span>
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", gap: "16px", paddingLeft: "36px" }}>
                <button style={{ background: "none", border: "none", color: goalData.color, fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>+ Add more</button>
              </div>
            </div>
          </div>

          <div style={{
            marginTop: "auto",
            width: "100%",
            background: "rgba(255, 255, 255, 0.02)",
            padding: "20px",
            borderRadius: "16px",
            display: "flex",
            gap: "12px"
          }}>
            <span style={{ color: "#f59e0b" }}>💡</span>
            <div>
              <div style={{ fontSize: "12px", color: "white", fontWeight: 600 }}>Tip</div>
              <div style={{ fontSize: "11px", color: "#71717a", marginTop: "4px" }}>Break your goal into small milestones to track progress effectively.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
