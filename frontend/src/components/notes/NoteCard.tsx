"use client";

import { useState, CSSProperties } from "react";
import { Note } from "./types";

interface NoteCardProps {
  note: Note;
  onEdit: () => void;
  onDelete: () => void;
}

export default function NoteCard({ note, onEdit, onDelete }: NoteCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const styles: { [key: string]: CSSProperties } = {
    card: {
      background: isHovered ? "var(--bg-card)" : "var(--bg-secondary)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderLeftWidth: "3px",
      borderLeftStyle: "solid",
      borderLeftColor: note.color || "#8b5cf6",
      borderRadius: "20px",
      padding: "20px",
      height: "260px",
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      transform: isHovered ? "translateY(-4px)" : "translateY(0)",
      boxShadow: isHovered ? "var(--shadow-glow)" : "none",
      position: "relative",
      overflow: "hidden",
    },
    header: {
      display: "flex",
      alignItems: "flex-start",
      gap: "10px",
    },
    typeIcon: {
      fontSize: "16px",
      opacity: 0.8,
    },
    title: {
      fontSize: "18px",
      fontWeight: 700,
      flex: 1,
      color: "white",
      margin: 0,
    },
    content: {
      fontSize: "14px",
      color: "var(--text-secondary)",
      lineHeight: 1.5,
      maxHeight: "150px",
      overflow: "hidden",
      display: "-webkit-box",
      WebkitLineClamp: 6,
      WebkitBoxOrient: "vertical",
      textOverflow: "ellipsis",
      flex: 1,
    },
    footer: {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      marginTop: "8px",
    },
    tags: {
      display: "flex",
      flexWrap: "wrap",
      gap: "8px",
    },
    tag: {
      padding: "4px 12px",
      borderRadius: "var(--radius-full)",
      fontSize: "11px",
      fontWeight: 600,
      backgroundColor: `${note.color || "#8b5cf6"}15`,
      color: note.color || "#8b5cf6",
    },
    meta: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: "12px",
      borderTop: "1px solid var(--border-glass)",
    },
    time: {
      fontSize: "12px",
      color: "var(--text-muted)",
    },
    actions: {
      display: "flex",
      gap: "10px",
      opacity: isHovered ? 1 : 0,
      transition: "opacity 0.2s",
    },
    actionBtn: {
      background: "none",
      border: "none",
      cursor: "pointer",
      fontSize: "14px",
      padding: "4px",
      color: "var(--text-muted)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }
  };

  return (
    <div 
      style={styles.card}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={styles.header}>
        <span style={styles.typeIcon}>{note.type === 'checklist' ? '📋' : '📝'}</span>
        <h3 style={styles.title}>{note.title || "Untitled Note"}</h3>
        <span style={{ fontSize: "16px", opacity: 0.3 }}>⋮</span>
      </div>
      <div style={styles.content}>
        <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{note.content}</p>
      </div>
      <div style={styles.footer}>
        <div style={styles.tags}>
          {note.tags.map(tag => (
            <span key={tag} style={styles.tag}>
              {tag}
            </span>
          ))}
        </div>
        <div style={styles.meta}>
          <span style={styles.time}>{new Date(note.updated_at).toLocaleDateString()}</span>
          <div style={styles.actions}>
            <button 
              style={styles.actionBtn} 
              onClick={(e) => { e.stopPropagation(); onEdit(); }} 
              title="Edit Note"
            >
              ✏️
            </button>
            <button 
              style={{ ...styles.actionBtn, color: "#ef4444" }} 
              onClick={(e) => { e.stopPropagation(); onDelete(); }} 
              title="Delete Note"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
