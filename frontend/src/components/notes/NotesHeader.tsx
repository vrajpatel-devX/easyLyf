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
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-color)",
      padding: "8px 16px",
      borderRadius: "var(--radius-full)",
      width: "300px",
    },
    searchInput: {
      background: "none",
      border: "none",
      color: "var(--text-primary)",
      outline: "none",
      width: "100%",
      fontSize: "14px",
    },
    filterBtn: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      padding: "8px 16px",
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-color)",
      color: "var(--text-primary)",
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
    <header style={styles.header}>
      <div>
        <h1 style={styles.title}>Notes</h1>
      </div>
      <div style={styles.right}>
        <div style={styles.searchBar}>
          <span>🔍</span>
          <input 
            type="text" 
            placeholder="Search notes..." 
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        <button style={styles.filterBtn}>
          <span>⏳</span>
          Filter
        </button>
        <button style={styles.newNoteBtn} onClick={onNewNote}>
          <span>+</span>
          New Note
        </button>
      </div>
    </header>
  );
}
