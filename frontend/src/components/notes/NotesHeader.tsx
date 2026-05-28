"use client";

import { CSSProperties } from "react";

interface NotesHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNewNote: () => void;
}

export default function NotesHeader({ searchQuery, onSearchChange, onNewNote }: NotesHeaderProps) {
  const styles: { [key: string]: CSSProperties } = {
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: "32px",
    },
    title: {
      fontSize: "32px",
      fontWeight: 700,
      marginBottom: "4px",
      background: "linear-gradient(135deg, #fff 0%, #94a3b8 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    },
    subtitle: {
      color: "var(--text-secondary)",
      fontSize: "14px",
    },
    right: {
      display: "flex",
      gap: "12px",
      alignItems: "center",
    },
    searchBar: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      padding: "10px 20px",
      borderRadius: "var(--radius-full)",
      width: "320px",
    },
    searchInput: {
      background: "none",
      border: "none",
      color: "white",
      outline: "none",
      width: "100%",
      fontSize: "14px",
    },
    filterBtn: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      padding: "10px 18px",
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      color: "white",
      borderRadius: "var(--radius-lg)",
      cursor: "pointer",
      fontSize: "14px",
    },
    newNoteBtn: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      padding: "8px 20px",
      background: "var(--gradient-primary)",
      color: "white",
      border: "none",
      borderRadius: "var(--radius-full)",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: 600,
      boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
    },
  };

  return (
    <header style={styles.header} className="notes-header">
      <div>
        <h1 style={styles.title}>Notes</h1>
      </div>
      <div style={styles.right} className="notes-header-right">
        <div style={styles.searchBar} className="notes-search-bar">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        <button style={styles.filterBtn} className="notes-filter-btn">
          <span>⏳</span>
          Filter
        </button>
        <button style={styles.newNoteBtn} onClick={onNewNote} className="notes-new-btn">
          <span>+</span>
          New Note
        </button>
      </div>
    </header>
  );
}
