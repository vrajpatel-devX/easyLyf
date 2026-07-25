"use client";
import { apiFetch } from "@/lib/api";
import "./mobile-view.css";

import { useState, useEffect, useRef, CSSProperties } from "react";
import GoalRoadmap from "./GoalRoadmap";
import { useOptimisticToggle } from "@/lib/useOptimisticToggle";


interface MilestoneTask {
  id: number;
  text: string;
  completed: boolean;
}

interface MilestoneGroup {
  id: number;
  title: string;
  status: "Completed" | "In Progress" | "Upcoming";
  dueDate?: string;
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

export default function GoalDetailPage({ goal: initialGoal, onBack, onEdit }: GoalDetailPageProps) {
  const [goal, setGoal] = useState<Goal>(initialGoal);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<number | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if ((!goal.milestoneGroups || goal.milestoneGroups.length === 0) && (goal as any).milestones && (goal as any).milestones.length > 0) {
      const migratedGroups: MilestoneGroup[] = (goal as any).milestones.map((m: any, idx: number) => ({
        id: Date.now() + idx,
        title: m.text || m.title || "Untitled milestone",
        status: m.completed ? "Completed" : "Upcoming",
        tasks: []
      }));
      
      const newGoal = {
        ...goal,
        milestoneGroups: migratedGroups,
        milestones: []
      };
      
      setGoal(newGoal as any);
      
      apiFetch(`http://127.0.0.1:8000/api/goals/${goal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          milestone_groups: migratedGroups,
          milestones: []
        })
      }).catch(console.error);
    }
  }, [goal.id]);

  const goalRef = useRef(goal);
  useEffect(() => { goalRef.current = goal; }, [goal]);

  const { toggle: toggleDebounced } = useOptimisticToggle<string>({
    debounceMs: 500,
    onApiCall: async (key) => {
      const currentGoal = goalRef.current;
      if (key.startsWith("simple-")) {
        await apiFetch(`http://127.0.0.1:8000/api/goals/${currentGoal.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ milestones: (currentGoal as any).milestones })
        });
      } else {
        await apiFetch(`http://127.0.0.1:8000/api/goals/${currentGoal.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ milestone_groups: currentGoal.milestoneGroups })
        });
      }
    }
  });

  const saveToBackend = async (newGroups: MilestoneGroup[]) => {
    // Legacy direct save, used for adds/deletes
    try {
      await apiFetch(`http://127.0.0.1:8000/api/goals/${goal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ milestone_groups: newGroups })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleSimpleMilestone = (idx: number) => {
    const newMilestones = [...(goal as any).milestones];
    const currentState = newMilestones[idx].completed;
    newMilestones[idx].completed = !currentState;
    setGoal({ ...goal, milestones: newMilestones } as any);
    toggleDebounced(`simple-${idx}`, currentState);
  };

  const handleAddSubMilestone = (groupIdx: number) => {
    const newGroups = [...goal.milestoneGroups];
    newGroups[groupIdx].tasks.push({ id: Date.now(), text: "", completed: false });
    setGoal({ ...goal, milestoneGroups: newGroups });
    saveToBackend(newGroups);
  };

  const handleUpdateSubMilestoneText = (groupIdx: number, taskIdx: number, text: string) => {
    const newGroups = [...goal.milestoneGroups];
    newGroups[groupIdx].tasks[taskIdx].text = text;
    setGoal({ ...goal, milestoneGroups: newGroups });
    saveToBackend(newGroups);
  };

  const handleToggleSubMilestone = (groupIdx: number, taskIdx: number) => {
    const newGroups = [...goal.milestoneGroups];
    const currentState = newGroups[groupIdx].tasks[taskIdx].completed;
    newGroups[groupIdx].tasks[taskIdx].completed = !currentState;
    
    const completedTasks = newGroups[groupIdx].tasks.filter(t => t.completed).length;
    if (completedTasks === 0) newGroups[groupIdx].status = "Upcoming";
    else if (completedTasks === newGroups[groupIdx].tasks.length) newGroups[groupIdx].status = "Completed";
    else newGroups[groupIdx].status = "In Progress";

    setGoal({ ...goal, milestoneGroups: newGroups });
    toggleDebounced(`sub-${groupIdx}-${taskIdx}`, currentState);
  };

  const handleDeleteSubMilestone = (groupIdx: number, taskIdx: number) => {
    const newGroups = [...goal.milestoneGroups];
    newGroups[groupIdx].tasks.splice(taskIdx, 1);
    
    const completedTasks = newGroups[groupIdx].tasks.filter(t => t.completed).length;
    if (newGroups[groupIdx].tasks.length === 0) newGroups[groupIdx].status = "Upcoming";
    else if (completedTasks === 0) newGroups[groupIdx].status = "Upcoming";
    else if (completedTasks === newGroups[groupIdx].tasks.length) newGroups[groupIdx].status = "Completed";
    else newGroups[groupIdx].status = "In Progress";

    setGoal({ ...goal, milestoneGroups: newGroups });
    saveToBackend(newGroups);
  };

  const handleToggleMasterMilestone = (groupIdx: number) => {
    const newGroups = [...goal.milestoneGroups];
    const group = newGroups[groupIdx];
    const isCurrentlyCompleted = group.status === "Completed";
    
    if (isCurrentlyCompleted) {
       group.tasks.forEach(t => t.completed = false);
       group.status = "Upcoming";
    } else {
       group.tasks.forEach(t => t.completed = true);
       group.status = "Completed";
    }
    
    setGoal({ ...goal, milestoneGroups: newGroups });
    toggleDebounced(`master-${groupIdx}`, isCurrentlyCompleted);
  };

  const handleDeleteGoal = async () => {
    if (window.confirm("Are you sure you want to delete this goal? This cannot be undone.")) {
      try {
        await apiFetch(`http://127.0.0.1:8000/api/goals/${goal.id}`, { method: 'DELETE' });
        onBack();
      } catch (e) {
        console.error("Error deleting goal", e);
      }
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const progress = Math.min(target.scrollTop / 400, 1);
    setScrollProgress(progress);
  };

  const selectedMilestoneIndex = goal.milestoneGroups?.findIndex(m => m.id === selectedMilestoneId);
  const selectedMilestone = selectedMilestoneIndex !== undefined && selectedMilestoneIndex !== -1 ? goal.milestoneGroups[selectedMilestoneIndex] : null;

  const styles: { [key: string]: CSSProperties } = {
    overlay: {
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "#000000",
      zIndex: 100,
      overflowY: "auto",
      overflowX: "hidden",
      scrollBehavior: "smooth",
      boxSizing: "border-box",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "20px 32px",
      position: "sticky",
      top: 0,
      background: scrollProgress > 0.1 ? "rgba(0, 0, 0, 0.8)" : "transparent",
      backdropFilter: scrollProgress > 0.1 ? "blur(20px)" : "none",
      zIndex: 200,
      borderBottom: scrollProgress > 0.1 ? "1px solid rgba(255, 255, 255, 0.05)" : "1px solid transparent",
      transition: "all 0.3s ease",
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
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      padding: "8px 16px",
      color: "white",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
    },
    heroCard: {
      background: "radial-gradient(circle at top left, rgba(255, 255, 255, 0.05), transparent)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "40px",
      padding: "60px",
      display: "flex",
      flexDirection: "column",
      gap: "48px",
      position: "sticky",
      top: "100px",
      margin: "0 32px 60px 32px",
      zIndex: 140,
      boxSizing: "border-box",
      transform: `scale(${1 - scrollProgress * 0.05}) translateY(${scrollProgress * -20}px)`,
      opacity: 1 - scrollProgress * 0.5,
      filter: `blur(${scrollProgress * 4}px)`,
      transition: "transform 0.1s linear, opacity 0.1s linear, filter 0.1s linear",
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
      marginBottom: "4px",
      marginTop: "-40px",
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
    roadmapWrapper: {
      marginTop: "12px",
      width: "100%",
    },
    section: {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
    },
    milestonesSection: {
      display: "flex",
      flexDirection: "column",
      gap: "32px",
      minHeight: "100vh",
      background: "#000000",
      padding: "60px 40px 120px 40px",
      position: "relative",
      zIndex: 150,
      borderTop: "1px solid rgba(255, 255, 255, 0.05)",
      boxShadow: "0 -40px 80px rgba(0,0,0,0.8)",
      borderRadius: "48px 48px 0 0",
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
      paddingBottom: "100px",
    },
    milestoneCard: {
      background: "rgba(255, 255, 255, 0.03)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "28px",
      padding: "32px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      position: "relative",
      overflow: "hidden",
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
    detailOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "#000000",
      zIndex: 1000,
      padding: "40px",
      display: "flex",
      flexDirection: "column",
      gap: "32px",
      animation: "slideInRight 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
    },
    detailHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    closeDetailBtn: {
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid var(--border-glass)",
      borderRadius: "12px",
      padding: "8px 16px",
      color: "white",
      fontSize: "14px",
      cursor: "pointer",
    },
    detailTitleArea: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    detailStatus: {
      fontSize: "11px",
      fontWeight: 700,
      color: goal.color,
      textTransform: "uppercase",
      letterSpacing: "1px",
    },
    detailTitle: {
      fontSize: "32px",
      fontWeight: 700,
      margin: 0,
      color: "white",
    },
    detailContent: {
      flex: 1,
      display: "grid",
      gridTemplateColumns: "1fr 350px",
      gap: "40px",
      minHeight: 0,
    },
    taskListLarge: {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      padding: "24px",
      background: "rgba(255, 255, 255, 0.02)",
      borderRadius: "24px",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      overflowY: "auto",
    },
    statsSidebar: {
      display: "flex",
      flexDirection: "column",
      gap: "24px",
    },
    statBox: {
      padding: "24px",
      background: "rgba(255, 255, 255, 0.02)",
      borderRadius: "20px",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    },
  };

  return (
    <div style={styles.overlay} onScroll={handleScroll} className="custom-scrollbar goal-detail-overlay">
      <header style={styles.header} className="goal-detail-header">
        <button style={styles.backBtn} onClick={onBack} className="goal-detail-back-btn">
          <span>←</span> Back to Goals
        </button>
        <div style={{ display: "flex", gap: "12px" }} className="goal-detail-header-actions">
          <button 
            style={{ ...styles.editBtn, color: "#ef4444", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)" }} 
            className="goal-detail-edit-btn" 
            onClick={handleDeleteGoal}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; }}
          >
            <span>🗑️</span> Delete Goal
          </button>
          <button style={styles.editBtn} onClick={onEdit} className="goal-detail-edit-btn">
            <span>✏️</span> Edit Goal
          </button>
          <button style={{ ...styles.editBtn, padding: "8px 10px" }} className="goal-detail-edit-btn">⋮</button>
        </div>
      </header>

      {/* Hero Section (Fixed) */}
      <div style={styles.heroCard} className="goal-detail-hero">
        <div style={styles.heroContent} className="goal-detail-hero-content">
          <div style={styles.iconCircle} className="goal-detail-icon-circle">
            {categoryIcons[goal.category] || categoryIcons[goal.category + " Goal"] || "🎯"}
          </div>
          <div style={styles.heroText}>
            <span style={styles.goalType} className="goal-detail-goal-type">{goal.category} GOAL</span>
            <h1 style={styles.goalTitle} className="goal-detail-title">{goal.title}</h1>
            <p style={styles.goalDesc} className="goal-detail-desc">{goal.description}</p>

            <div style={styles.metaGrid} className="goal-detail-meta-grid">
              <div style={styles.metaItem}>
                <span style={styles.metaIcon}>📅</span>
                <div>
                  <span style={styles.metaLabel} className="goal-detail-meta-label">Target Date</span>
                  <span style={styles.metaValue} className="goal-detail-meta-value">{goal.dueDate}</span>
                </div>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.metaIcon}>🚩</span>
                <div>
                  <span style={styles.metaLabel} className="goal-detail-meta-label">Priority</span>
                  <span style={{ ...styles.metaValue, color: goal.priority === "High" ? "#ef4444" : "#f59e0b" }} className="goal-detail-meta-value">{goal.priority}</span>
                </div>
              </div>
              <div style={styles.metaItem}>
                <span style={styles.metaIcon}>📁</span>
                <div>
                  <span style={styles.metaLabel} className="goal-detail-meta-label">Category</span>
                  <span style={styles.metaValue} className="goal-detail-meta-value">{goal.category}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Horizontal Roadmap */}
        <div style={styles.roadmapWrapper}>
          <GoalRoadmap
            goalColor={goal.color}
            steps={goal.milestoneGroups && goal.milestoneGroups.length > 0 ?
              goal.milestoneGroups.map(group => ({
                id: group.id,
                label: group.title,
                status: group.status === "Completed" ? "completed" : group.status === "In Progress" ? "active" : "upcoming"
              })) : (goal as any).milestones && (goal as any).milestones.length > 0 ?
              (goal as any).milestones.map((m: any, idx: number) => ({
                id: idx + 1,
                label: m.text || m.title || "Untitled step",
                status: m.completed ? "completed" : "upcoming"
              })) :
              [
                { id: 1, label: "Define Goal", status: "completed" },
                { id: 2, label: "Planning", status: "active" },
                { id: 3, label: "Execution", status: "upcoming" },
                { id: 4, label: "Review", status: "upcoming" },
                { id: 5, label: "Complete", status: "upcoming" },
              ]
            }
          />
        </div>
      </div>

      {/* Milestones Section (Scrollable Area) */}
      <section style={styles.milestonesSection} className="goal-detail-milestones-section">
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle} className="goal-detail-section-title">Milestones</h2>
          <button style={styles.addMilestoneBtn} className="goal-detail-add-milestone-btn">+ Add Milestone</button>
        </div>

        <div style={styles.milestonesScrollArea} className="custom-scrollbar">
          <div style={styles.milestonesGrid} className="goal-detail-milestones-grid">
            {goal.milestoneGroups && goal.milestoneGroups.length > 0 ? (
              goal.milestoneGroups.map((group, idx) => (
                <div
                  key={group.id}
                  style={{ ...styles.milestoneCard, cursor: "pointer" }}
                  className="goal-detail-milestone-card"
                  onClick={() => setSelectedMilestoneId(group.id)}
                >
                  <div style={styles.msHeader}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span style={{ fontSize: "14px", fontWeight: 700, color: "white" }} className="goal-detail-milestone-title">{idx + 1} {group.title}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div 
                        style={{
                          ...styles.checkbox,
                          backgroundColor: group.status === "Completed" ? goal.color : "transparent",
                          borderColor: group.status === "Completed" ? goal.color : "rgba(255, 255, 255, 0.2)"
                        }}
                        onClick={(e) => { e.stopPropagation(); handleToggleMasterMilestone(idx); }}
                      >
                         {group.status === "Completed" && <span style={{ fontSize: "10px", color: "white" }}>✓</span>}
                      </div>
                      <span style={{
                        ...styles.msStatus,
                        background: group.status === "Completed" ? "rgba(34, 197, 94, 0.1)" : group.status === "In Progress" ? "rgba(59, 130, 246, 0.1)" : "rgba(113, 113, 122, 0.1)",
                        color: group.status === "Completed" ? "#22c55e" : group.status === "In Progress" ? "#3b82f6" : "#71717a"
                      }}>
                        {group.status}
                      </span>
                    </div>
                  </div>

                    <div style={styles.taskList} onClick={(e) => e.stopPropagation()}>
                      {group.tasks.slice(0, 2).map((task, taskIdx) => (
                        <div key={task.id} style={styles.taskItem}>
                          <span style={{ fontSize: "12px", color: "var(--text-muted)", width: "16px" }}>{taskIdx + 1}</span>
                          <div 
                            style={{
                              ...styles.checkbox,
                              backgroundColor: task.completed ? goal.color : "transparent",
                              borderColor: task.completed ? goal.color : "rgba(255, 255, 255, 0.2)"
                            }}
                            onClick={() => handleToggleSubMilestone(idx, taskIdx)}
                          >
                            {task.completed && <span style={{ fontSize: "10px", color: "white" }}>✓</span>}
                          </div>
                          <span style={{ color: task.completed ? "var(--text-muted)" : "white", textDecoration: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} className="goal-detail-task-text">
                            {task.text}
                          </span>
                        </div>
                      ))}
                    {group.tasks.length > 2 && (
                      <div style={{ fontSize: "12px", color: "var(--text-muted)", paddingLeft: "30px", fontStyle: "italic" }}>
                        + {group.tasks.length - 2} more sub-milestones...
                      </div>
                    )}
                    <button style={styles.addSubMilestoneBtn} onClick={(e) => { e.stopPropagation(); setSelectedMilestoneId(group.id); }}>+ Add Sub-milestone</button>
                  </div>
                  <div style={styles.msFooter}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--text-muted)" }}>
                      <span>{group.tasks.length > 0 ? `${group.tasks.filter(t => t.completed).length} / ${group.tasks.length} completed` : (group.status === "Completed" ? "1 / 1 completed" : "0 / 1 completed")}</span>
                      {group.dueDate && <span>📅 {new Date(group.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                    </div>
                    <div style={styles.msProgressContainer}>
                      <div style={{
                        height: "100%",
                        background: group.status === "Completed" ? "#22c55e" : goal.color,
                        width: group.tasks.length > 0 ? `${(group.tasks.filter(t => t.completed).length / group.tasks.length) * 100}%` : (group.status === "Completed" ? "100%" : "0%"),
                        boxShadow: `0 0 10px ${goal.color}33`
                      }} />
                    </div>
                  </div>
                </div>
              ))
            ) : (goal as any).milestones && (goal as any).milestones.length > 0 ? (
              (goal as any).milestones.map((m: any, i: number) => (
                <div key={i} style={styles.milestoneCard} className="goal-detail-milestone-card">
                  <div style={styles.msHeader}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1, paddingRight: "10px" }}>
                      <span style={{ fontSize: "14px", fontWeight: 700, color: "white", wordBreak: "break-word" }} className="goal-detail-milestone-title">{i + 1} {m.text || m.title || "Untitled milestone"}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div 
                        style={{
                          ...styles.checkbox,
                          backgroundColor: m.completed ? goal.color : "transparent",
                          borderColor: m.completed ? goal.color : "rgba(255, 255, 255, 0.2)",
                          flexShrink: 0,
                          cursor: "pointer"
                        }}
                        onClick={(e) => { e.stopPropagation(); handleToggleSimpleMilestone(i); }}
                      >
                        {m.completed && <span style={{ fontSize: "10px", color: "white" }}>✓</span>}
                      </div>
                      <span style={{
                        ...styles.msStatus,
                        background: m.completed ? "rgba(34, 197, 94, 0.1)" : "rgba(113, 113, 122, 0.1)",
                        color: m.completed ? "#22c55e" : "#71717a",
                        flexShrink: 0
                      }}>
                        {m.completed ? "COMPLETED" : "UPCOMING"}
                      </span>
                    </div>
                  </div>
                  
                  <div style={styles.taskList}>
                    <button style={styles.addSubMilestoneBtn}>+ Add Sub-milestone</button>
                  </div>
                  
                  <div style={styles.msFooter}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--text-muted)" }}>
                      <span>{m.completed ? "1 / 1 completed" : "0 / 1 completed"}</span>
                      {goal.dueDate && <span>📅 {new Date(goal.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                    </div>
                    <div style={styles.msProgressContainer}>
                      <div style={{
                        height: "100%",
                        background: m.completed ? "#22c55e" : goal.color,
                        width: m.completed ? "100%" : "0%",
                        boxShadow: `0 0 10px ${goal.color}33`
                      }} />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ color: "var(--text-muted)", gridColumn: "span 3", textAlign: "center", padding: "40px" }}>
                No milestones added yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Milestone Detail Overlay */}
      {selectedMilestone && (
        <div style={styles.detailOverlay} className="goal-milestone-detail-overlay">
          <style>{`
            @keyframes slideInRight {
              from { transform: translateX(100%); opacity: 0; }
              to { transform: translateX(0); opacity: 1; }
            }
          `}</style>

          <header style={styles.detailHeader}>
            <button style={styles.closeDetailBtn} onClick={() => setSelectedMilestoneId(null)}>
              ← Back to Overview
            </button>
            <div style={{ display: "flex", gap: "12px" }}>
              <button style={{ ...styles.editBtn, background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}>
                Save Changes
              </button>
            </div>
          </header>

          <div style={styles.detailTitleArea}>
            <span style={styles.detailStatus}>{selectedMilestone.status} MILESTONE</span>
            <h2 style={styles.detailTitle} className="goal-milestone-detail-title">{selectedMilestone.title}</h2>
          </div>

          <div style={styles.detailContent} className="goal-milestone-detail-content">
            <div style={styles.taskListLarge} className="custom-scrollbar goal-milestone-task-list">
              <h3 style={{ fontSize: "18px", color: "white", marginBottom: "20px" }}>Sub-milestones</h3>
              {selectedMilestone.tasks.map((task, taskIdx) => (
                <div key={task.id} style={{ ...styles.taskItem, padding: "16px", background: "rgba(255,255,255,0.02)", borderRadius: "16px" }}>
                  <span style={{ fontSize: "14px", color: "var(--text-muted)", width: "24px", fontWeight: 600 }}>{taskIdx + 1}</span>
                  <div 
                    style={{
                      ...styles.checkbox,
                      width: "24px",
                      height: "24px",
                      backgroundColor: task.completed ? goal.color : "transparent",
                      borderColor: task.completed ? goal.color : "rgba(255, 255, 255, 0.2)"
                    }}
                    onClick={() => handleToggleSubMilestone(selectedMilestoneIndex!, taskIdx)}
                  >
                    {task.completed && <span style={{ fontSize: "14px", color: "white" }}>✓</span>}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}>
                    <input 
                      style={{ background: "transparent", border: "none", color: task.completed ? "var(--text-muted)" : "white", textDecoration: "none", outline: "none", fontSize: "16px", width: "100%" }}
                      value={task.text}
                      onChange={(e) => handleUpdateSubMilestoneText(selectedMilestoneIndex!, taskIdx, e.target.value)}
                      placeholder="Type sub-milestone..."
                    />
                    <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Added on {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <button 
                    style={{ background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#71717a", cursor: "pointer", width: "36px", height: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
                    onClick={() => handleDeleteSubMilestone(selectedMilestoneIndex!, taskIdx)}
                    title="Delete Sub-milestone"
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.2)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; e.currentTarget.style.color = '#71717a'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button 
                style={{ ...styles.addSubMilestoneBtn, marginTop: "12px", fontSize: "14px" }}
                onClick={() => handleAddSubMilestone(selectedMilestoneIndex!)}
              >
                + Add new sub-milestone
              </button>
            </div>

            <div style={styles.statsSidebar} className="goal-milestone-stats-sidebar">
              <div style={styles.statBox} className="goal-milestone-stat-box">
                <span style={{ fontSize: "14px", color: "var(--text-secondary)" }}>Completion Progress</span>
                <div style={{ fontSize: "32px", fontWeight: 700, color: "white" }}>
                  {selectedMilestone.tasks.length > 0 ? Math.round((selectedMilestone.tasks.filter(t => t.completed).length / selectedMilestone.tasks.length) * 100) : (selectedMilestone.status === "Completed" ? 100 : 0)}%
                </div>
                <div style={{ ...styles.msProgressContainer, height: "8px" }}>
                  <div style={{
                    height: "100%",
                    background: goal.color,
                    width: selectedMilestone.tasks.length > 0 ? `${(selectedMilestone.tasks.filter(t => t.completed).length / selectedMilestone.tasks.length) * 100}%` : (selectedMilestone.status === "Completed" ? "100%" : "0%"),
                    boxShadow: `0 0 15px ${goal.color}`
                  }} />
                </div>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                  {selectedMilestone.tasks.length > 0 ? `${selectedMilestone.tasks.filter(t => t.completed).length} of ${selectedMilestone.tasks.length} tasks finished` : "No sub-tasks"}
                </span>
              </div>

              <div style={styles.statBox} className="goal-milestone-stat-box">
                <span style={{ fontSize: "14px", color: "var(--text-secondary)" }}>Milestone Notes</span>
                <p style={{ fontSize: "14px", color: "var(--text-muted)", margin: 0, lineHeight: "1.6" }}>
                  Add specific notes for this milestone here. You can track progress details, blockers, or specific requirements for {selectedMilestone.title}.
                </p>
                <button style={{ ...styles.addSubMilestoneBtn, color: goal.color }}>Edit Notes</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
