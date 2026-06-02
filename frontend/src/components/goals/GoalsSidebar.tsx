"use client";
import "./mobile-view.css";

import { CSSProperties } from "react";

interface Category {
  name: string;
  count: number;
  color: string;
}

interface GoalsSidebarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (name: string) => void;
  selectedPriority: string;
  onSelectPriority: (priority: string) => void;
  onEditCategories?: () => void;
  hiddenCategories: string[];
  onToggleVisibility: (name: string) => void;
}

export default function GoalsSidebar({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedPriority,
  onSelectPriority,
  onEditCategories,
  hiddenCategories,
  onToggleVisibility
}: GoalsSidebarProps) {
  const styles: { [key: string]: CSSProperties } = {
    sidebar: {
      display: "flex",
      flexDirection: "column",
      gap: "24px",
    },
    card: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "24px",
      padding: "20px",
    },
    cardTitle: {
      fontSize: "15px",
      fontWeight: 600,
      marginBottom: "16px",
      color: "var(--text-primary)",
      marginTop: 0,
    },
    catList: {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      maxHeight: "250px",
      overflowY: "auto",
      paddingRight: "4px",
    },
    catItem: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "2px 0",
      cursor: "pointer",
    },
    catInfo: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    catDot: {
      width: "8px",
      height: "8px",
      borderRadius: "50%",
    },
    catName: {
      fontSize: "14px",
      color: "var(--text-secondary)",
    },
    catRight: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    catCount: {
      fontSize: "12px",
      color: "var(--text-muted)",
    },
    eyeIcon: {
      cursor: "pointer",
      fontSize: "14px",
      opacity: 0.6,
      transition: "opacity 0.2s",
    },
    addCatBtn: {
      marginTop: "16px",
      background: "none",
      border: "none",
      color: "var(--accent-blue)",
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      padding: 0,
    },
  };

  const priorities = [
    { name: "High", color: "#ef4444" },
    { name: "Medium", color: "#f59e0b" },
    { name: "Low", color: "#22c55e" },
  ];

  return (
    <aside style={styles.sidebar} className="goals-sidebar">
      <div style={styles.card} className="goals-sidebar-card">
        <h3 style={styles.cardTitle} className="goals-sidebar-card-title">Categories</h3>
        <div style={styles.catList} className="custom-scrollbar goals-sidebar-cat-list">
          {categories.map(cat => (
            <div 
              key={cat.name} 
              style={{
                ...styles.catItem,
                background: selectedCategory === cat.name ? "rgba(255, 255, 255, 0.05)" : "transparent",
                padding: "8px 12px",
                borderRadius: "12px",
                opacity: hiddenCategories.includes(cat.name) ? 0.4 : 1
              }}
              onClick={() => onSelectCategory(cat.name)}
            >
              <div style={styles.catInfo}>
                <span style={{ ...styles.catDot, backgroundColor: cat.color }}></span>
                <span style={{ 
                  ...styles.catName, 
                  color: selectedCategory === cat.name ? "white" : "var(--text-secondary)",
                  fontWeight: selectedCategory === cat.name ? 600 : 400
                }} className="goals-sidebar-cat-name">
                  {cat.name}
                </span>
              </div>
              <div style={styles.catRight}>
                <span style={styles.catCount}>{cat.count}</span>
                <button 
                  style={{ 
                    ...styles.eyeIcon, 
                    background: "none",
                    border: "none",
                    padding: "4px",
                    display: "flex",
                    alignItems: "center",
                    color: (cat.name === "All" ? (categories.length > 1 && hiddenCategories.length === categories.length - 1) : hiddenCategories.includes(cat.name)) ? "var(--text-muted)" : "var(--text-secondary)",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleVisibility(cat.name);
                  }}
                >
                  {(cat.name === "All" ? (categories.length > 1 && hiddenCategories.length === categories.length - 1) : hiddenCategories.includes(cat.name)) ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <button 
          style={styles.addCatBtn}
          onClick={onEditCategories}
        >
          <span>+</span> Add Categories
        </button>
      </div>

      <div style={styles.card} className="goals-sidebar-card">
        <h3 style={styles.cardTitle}>Priorities</h3>
        <div style={{ ...styles.catList, maxHeight: "none" }}>
          {priorities.map(p => (
            <div
              key={p.name}
              style={{
                ...styles.catItem,
                background: selectedPriority === p.name ? "rgba(255, 255, 255, 0.05)" : "transparent",
                borderRadius: "12px",
                padding: "10px 12px",
                border: selectedPriority === p.name ? "1px solid var(--border-glass)" : "1px solid transparent",
              }}
              onClick={() => { onSelectPriority(p.name); onSelectCategory("All"); }}
            >
              <div style={styles.catInfo}>
                <span style={{ ...styles.catDot, borderRadius: "2px", backgroundColor: p.color }}></span>
                <span style={{ ...styles.catName, color: selectedPriority === p.name ? "white" : "var(--text-secondary)" }}>{p.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </aside>
  );
}
