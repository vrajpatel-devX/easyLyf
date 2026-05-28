"use client";

import { useState, useEffect, useCallback } from "react";
import { Category, Note } from "./types";
import CategoryModal from "./CategoryModal";

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (noteData: any) => void;
  categories: Category[];
  onEditCategories: () => void;
  initialNote?: Note | null;
}

export default function NoteModal({
  isOpen,
  onClose,
  onSave,
  categories,
  onEditCategories,
  initialNote
}: NoteModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialNote) {
        setTitle(initialNote.title || "");
        setContent(initialNote.content || "");
        const catName = initialNote.tags?.[0];
        const cat = categories.find(c => c.name === catName);
        setSelectedCategory(cat || categories[0] || null);
      } else {
        setTitle("");
        setContent("");
        setSelectedCategory(categories[0] || null);
      }
    }
  }, [isOpen, initialNote, categories]);

  if (!isOpen) return null;

  const styles: { [key: string]: CSSProperties } = {
    overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.7)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      backdropFilter: "blur(4px)",
    },
    modal: {
      background: "#111111",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "var(--radius-2xl)",
      width: "100%",
      maxWidth: "500px",
      padding: "32px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "4px",
    },
    modalTitle: {
      fontSize: "24px",
      fontWeight: 700,
      color: "white",
      margin: 0,
    },
    input: {
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "var(--radius-lg)",
      padding: "14px 18px",
      color: "white",
      fontSize: "16px",
      outline: "none",
    },
    textarea: {
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "var(--radius-lg)",
      padding: "14px 18px",
      color: "white",
      fontSize: "15px",
      minHeight: "180px",
      resize: "vertical",
      outline: "none",
    },
    catSection: {
      display: "flex",
      flexDirection: "column",
    },
    catHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "10px",
    },
    catLabel: {
      fontSize: "14px",
      fontWeight: 500,
      color: "var(--text-secondary)",
    },
    catEditBtn: {
      fontSize: "14px",
      color: "#4f46e5",
      background: "none",
      border: "none",
      cursor: "pointer",
      padding: 0,
      fontWeight: 600,
    },
    selectContainer: {
      position: "relative",
      width: "100%",
    },
    select: {
      width: "100%",
      background: "rgba(255, 255, 255, 0.05)",
      border: `1.5px solid ${selectedCategory?.color || '#3b82f6'}`,
      borderRadius: "14px",
      padding: "16px 20px",
      color: "white",
      fontSize: "16px",
      fontWeight: 600,
      appearance: "none",
      outline: "none",
      cursor: "pointer",
    },
    arrow: {
      position: "absolute",
      right: "20px",
      top: "50%",
      transform: "translateY(-50%)",
      pointerEvents: "none",
      fontSize: "12px",
      color: "white",
    },
    footer: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "12px",
      marginTop: "8px",
    },
    saveBtn: {
      background: "var(--gradient-primary)",
      color: "white",
      border: "none",
      padding: "12px 28px",
      borderRadius: "var(--radius-full)",
      fontWeight: 600,
      cursor: "pointer",
    },
    cancelBtn: {
      background: "transparent",
      color: "var(--text-secondary)",
      border: "1px solid var(--border-color)",
      padding: "12px 28px",
      borderRadius: "var(--radius-full)",
      cursor: "pointer",
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose} className="notes-modal-overlay">
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="notes-modal">
        <div style={styles.header}>
          <h2 style={styles.modalTitle}>{initialNote ? "Edit Note" : "New Note"}</h2>
          <button style={{ background: "none", border: "none", color: "white", cursor: "pointer", fontSize: "20px" }} onClick={onClose}>×</button>
        </div>

        <input
          style={styles.input}
          placeholder="Note Title (Header)..."
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <textarea
          style={styles.textarea}
          placeholder="Start writing..."
          value={content}
          onChange={e => setContent(e.target.value)}
        />

        <div style={styles.catSection}>
          <div style={styles.catHeader}>
            <span style={styles.catLabel}>Category</span>
            <button style={styles.catEditBtn} onClick={onEditCategories}>
              Edit
            </button>
          </div>
          <div style={styles.selectContainer}>
            <select
              style={styles.select}
              value={selectedCategory?.id || ""}
              onChange={(e) => {
                const cat = categories.find(c => c.id === parseInt(e.target.value));
                setSelectedCategory(cat || null);
              }}
            >
              {categories.length === 0 && <option value="">No categories</option>}
              {categories.map(cat => (
                <option key={cat.id} value={cat.id} style={{ background: "#111111", color: "white" }}>
                  {cat.name}
                </option>
              ))}
            </select>
            <span style={styles.arrow}>▼</span>
          </div>
        </div>

        <div style={styles.footer}>
          <button style={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button
            style={styles.saveBtn}
            onClick={() => onSave({ title, content, tags: [selectedCategory?.name].filter(Boolean), color: selectedCategory?.color || "#ffffff" })}
          >
            {initialNote ? "Update Note" : "Create Note"}
          </button>
        </div>
      </div>
    </div>
  );
}

import { CSSProperties } from "react";
