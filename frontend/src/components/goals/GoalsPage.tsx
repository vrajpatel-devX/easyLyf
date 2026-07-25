"use client";
import { apiFetch } from "@/lib/api";
import "./mobile-view.css";

import { useState, useCallback, CSSProperties } from "react";
import { useCachedFetch } from "@/lib/useCachedFetch";
import GoalCard from "./GoalCard";
import GoalsSidebar from "./GoalsSidebar";
import CreateGoalPage from "./CreateGoalPage";
import GoalCategoryModal from "./GoalCategoryModal";
import GoalDetailPage from "./GoalDetailPage";

interface Goal {
  id: number;
  title: string;
  description?: string;
  category: string;
  progress: number;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  color: string;
  milestones: { text: string; completed: boolean }[];
  milestoneGroups: any[];
  notes?: string;
  updatedAt?: string;
}

interface MetaCategory {
  id: number;
  name: string;
  color: string;
}

export default function GoalsPage() {
  const [isCreating, setIsCreating] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [isEditCategoriesOpen, setIsEditCategoriesOpen] = useState(false);
  const [hiddenCategories, setHiddenCategories] = useState<string[]>([]);
  const fetchGoalsRaw = useCallback(async (): Promise<Goal[]> => {
    const res = await apiFetch("http://127.0.0.1:8000/api/goals/");
    if (!res.ok) throw new Error("Failed to fetch goals");
    const data = await res.json();
    return data.map((g: any) => ({
       id: g.id,
       title: g.title,
       description: g.description,
       category: g.category,
       progress: g.progress,
       dueDate: g.due_date,
       priority: g.priority,
       color: g.color,
       milestones: g.milestones,
       milestoneGroups: g.milestone_groups,
       notes: g.notes,
       updatedAt: g.updated_at
    }));
  }, []);

  const fetchCategoriesRaw = useCallback(async (): Promise<MetaCategory[]> => {
    const res = await apiFetch("http://127.0.0.1:8000/api/categories/?module=goals");
    if (!res.ok) throw new Error("Failed to fetch categories");
    return res.json();
  }, []);

  const { data: goals = [], isLoading: loading, revalidate: fetchGoals } = useCachedFetch<Goal[]>("goals", fetchGoalsRaw);
  const { data: metaCategories = [], revalidate: fetchCategories } = useCachedFetch<MetaCategory[]>("goals-categories", fetchCategoriesRaw);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");

  const uniqueMetaCategories = Array.from(new Map(metaCategories.map(c => [c.name, c])).values());

  const categories = [
    { name: "All", count: goals.length, color: "var(--accent-blue)" },
    ...uniqueMetaCategories.map(cat => ({
      name: cat.name,
      count: goals.filter(g => g.category === cat.name).length,
      color: cat.color
    }))
  ];

  const filteredGoals = goals.filter(g => {
    const catMatch = selectedCategory === "All" || g.category === selectedCategory;
    const priMatch = selectedPriority === "All" || g.priority === selectedPriority;
    const visibilityMatch = !hiddenCategories.includes(g.category);
    return catMatch && priMatch && visibilityMatch;
  });

  const handleSaveGoal = (data: any) => {
    const payload = {
      title: data.title,
      description: data.description || "",
      category: data.category,
      progress: 0,
      due_date: data.dueDate || "Not Set",
      priority: data.priority,
      color: data.color,
      milestones: [],
      milestone_groups: data.milestoneGroups || [],
      notes: ""
    };

    setIsCreating(false);

    apiFetch("http://127.0.0.1:8000/api/goals/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to create goal");
        fetchGoals();
      })
      .catch((e) => {
        console.error(e);
        window.alert("Failed to create goal. Please try again.");
      });
  };

  const handleAddCategory = async (name: string, color: string = "#8b5cf6") => {
    try {
      const res = await apiFetch("http://127.0.0.1:8000/api/categories/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          module: "goals",
          name,
          color: color
        })
      });
      if (res.ok) fetchCategories();
    } catch (e) { console.error(e); }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      const res = await apiFetch(`http://127.0.0.1:8000/api/categories/${id}`, { method: "DELETE" });
      if (res.ok) fetchCategories();
    } catch (e) { console.error(e); }
  };

  const handleToggleVisibility = (name: string) => {
    if (name === "All") {
      if (hiddenCategories.length > 0) {
        setHiddenCategories([]);
      } else {
        setHiddenCategories(metaCategories.map(c => c.name));
      }
      return;
    }
    setHiddenCategories(prev =>
      prev.includes(name)
        ? prev.filter(c => c !== name)
        : [...prev, name]
    );
  };

  const styles: { [key: string]: CSSProperties } = {
    page: {
      padding: "32px",
      height: "100%",
      background: "#000000",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      position: "relative",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: "16px",
    },
    title: {
      fontSize: "32px",
      fontWeight: 700,
      background: "linear-gradient(135deg, #fff 0%, #94a3b8 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      margin: 0,
    },
    addBtn: {
      padding: "10px 24px",
      background: "var(--gradient-primary)",
      color: "white",
      border: "none",
      borderRadius: "var(--radius-full)",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
      boxShadow: "var(--shadow-glow)",
    },
    layout: {
      display: "grid",
      gridTemplateColumns: "300px 1fr",
      gap: "32px",
      flex: 1,
      overflow: "hidden",
    },
    mainContent: {
      overflowY: "auto",
      paddingRight: "8px",
      display: "flex",
      flexDirection: "column",
      gap: "16px",
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "20px",
    },
    statCard: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      padding: "16px 24px",
      borderRadius: "20px",
      display: "flex",
      flexDirection: "column",
      gap: "4px",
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
    goalsList: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
      gap: "24px",
    },
    goalsContainer: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "32px",
      padding: "24px",
      flex: 1,
      overflowY: "auto",
    }
  };

  return (
    <div style={styles.page} className="goals-page">
      <header style={styles.header} className="goals-page-header">
        <div>
          <h1 style={styles.title} className="goals-page-title">Goals Center</h1>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "24px" }} className="goals-page-header-right">
          <button style={styles.addBtn} className="goals-page-add-btn" onClick={() => setIsCreating(true)}>+ New Goal</button>
        </div>
      </header>

      <div style={{ marginBottom: "32px" }}>
        <div style={styles.statsGrid} className="goals-stats-grid">
          <div style={styles.statCard} className="goals-stat-card">
            <div style={styles.statValue} className="goals-stat-value">{goals.filter(g => g.progress < 100).length}</div>
            <div style={styles.statLabel} className="goals-stat-label">Active Goals</div>
          </div>
          <div style={styles.statCard} className="goals-stat-card">
            <div style={styles.statValue} className="goals-stat-value">{goals.length ? Math.round(goals.reduce((acc, curr) => acc + curr.progress, 0) / goals.length) : 0}%</div>
            <div style={styles.statLabel} className="goals-stat-label">Average Progress</div>
          </div>
          <div style={styles.statCard} className="goals-stat-card">
            <div style={{ ...styles.statValue, color: "var(--accent-green)" }} className="goals-stat-value">{goals.filter(g => g.progress === 100).length}</div>
            <div style={styles.statLabel} className="goals-stat-label">Completed Goals</div>
          </div>
        </div>
      </div>

      <div style={styles.layout} className="goals-page-layout">
        <GoalsSidebar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedPriority={selectedPriority}
          onSelectPriority={setSelectedPriority}
          onEditCategories={() => setIsEditCategoriesOpen(true)}
          hiddenCategories={hiddenCategories}
          onToggleVisibility={handleToggleVisibility}
        />

        <div style={{ ...styles.mainContent, overflowY: "hidden" }} className="goals-main-content">

          <div style={styles.goalsContainer} className="custom-scrollbar goals-container">
            {loading ? (
              <div style={{ color: "var(--text-secondary)", textAlign: "center", padding: "40px" }}>Loading goals...</div>
            ) : filteredGoals.length === 0 ? (
               <div style={{ color: "var(--text-muted)", textAlign: "center", padding: "40px" }}>No goals found. Set your first big goal!</div>
            ) : (
              <div style={styles.goalsList} className="goals-list">
                {filteredGoals.map(goal => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onClick={() => setSelectedGoal(goal)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {isCreating && (
        <CreateGoalPage
          onClose={() => setIsCreating(false)}
          onSave={handleSaveGoal}
          metaCategories={metaCategories}
          onEditCategories={() => setIsEditCategoriesOpen(true)}
        />
      )}

      <GoalCategoryModal
        isOpen={isEditCategoriesOpen}
        onClose={() => setIsEditCategoriesOpen(false)}
        categories={metaCategories}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      {selectedGoal && (
        <GoalDetailPage
          goal={selectedGoal}
          onBack={() => {
            setSelectedGoal(null);
            fetchGoals(); // Refresh goals in case they were updated in details
          }}
          onEdit={() => {
            setSelectedGoal(null);
            // In a real app, this would open edit mode
          }}
        />
      )}
    </div>
  );
}
