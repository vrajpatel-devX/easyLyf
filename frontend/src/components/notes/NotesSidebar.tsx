"use client";

import { CSSProperties } from "react";
import { Category } from "./types";

interface NotesSidebarProps {
  categories: (Category & { count: number })[];
  onAddCategory: () => void;
  hiddenCategories: string[];
  onToggleVisibility: (name: string) => void;
  selectedCategory: string;
  onSelectCategory: (name: string) => void;
}

export default function NotesSidebar({
  categories,
  onAddCategory,
  hiddenCategories,
  onToggleVisibility,
  selectedCategory,
  onSelectCategory
}: NotesSidebarProps) {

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
      gap: "4px",
      maxHeight: "220px", // Limits to roughly 5 items
      overflowY: "auto",
      paddingRight: "4px",
    },
    catItem: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "8px 12px",
      borderRadius: "12px",
      cursor: "pointer",
      transition: "all 0.2s ease",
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
      color: "var(--accent-purple)",
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      padding: "0 12px",
    }
  };

  const totalNotesCount = categories.reduce((acc, cat) => acc + cat.count, 0);

  return (
    <aside style={styles.sidebar} className="notes-sidebar">
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Categories</h3>
        <div style={styles.catList} className="custom-scrollbar catList">
          {/* All Categories Item */}
          <div
            style={{
              ...styles.catItem,
              background: selectedCategory === "All" ? "rgba(255, 255, 255, 0.05)" : "transparent"
            }}
            onClick={() => onSelectCategory("All")}
          >
            <div style={styles.catInfo}>
              <span style={{ ...styles.catDot, backgroundColor: "var(--accent-blue)" }}></span>
              <span style={{
                ...styles.catName,
                color: selectedCategory === "All" ? "white" : "var(--text-secondary)",
                fontWeight: selectedCategory === "All" ? 600 : 400
              }}>
                All
              </span>
            </div>
            <div style={styles.catRight}>
              <span style={styles.catCount}>{totalNotesCount}</span>
              <button
                style={{
                  ...styles.eyeIcon,
                  background: "none",
                  border: "none",
                  padding: "4px",
                  display: "flex",
                  alignItems: "center",
                  color: "var(--text-secondary)",
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  // For "All", clicking the eye can clear all hidden categories
                  onToggleVisibility("__all__");
                }}
                title="Show all hidden categories"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              </button>
            </div>
          </div>

          {categories.map(cat => (
            <div
              key={cat.name}
              style={{
                ...styles.catItem,
                background: selectedCategory === cat.name ? "rgba(255, 255, 255, 0.05)" : "transparent",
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
                }}>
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
                    color: hiddenCategories.includes(cat.name) ? "var(--text-muted)" : "var(--text-secondary)",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleVisibility(cat.name);
                  }}
                  title={hiddenCategories.includes(cat.name) ? "Show notes" : "Hide notes"}
                >
                  {hiddenCategories.includes(cat.name) ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
        <button style={styles.addCatBtn} onClick={onAddCategory}>
          <span>+</span> Add Category
        </button>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
      `}</style>
    </aside>
  );
}
