"use client";

import { CSSProperties } from "react";

interface NotesHeaderProps {
  onNewNote: () => void;
}

export default function NotesHeader({ onNewNote }: NotesHeaderProps) {
  const styles: { [key: string]: CSSProperties } = {
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "32px",
    },
    title: {
      fontSize: "32px",
      fontWeight: 700,
      margin: 0,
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

        <button style={styles.newNoteBtn} onClick={onNewNote} className="notes-new-btn">
          <span>+</span>
          New Note
        </button>
      </div>
    </header>
  );
}
