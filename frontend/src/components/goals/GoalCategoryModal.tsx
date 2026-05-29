"use client";
import "./mobile-view.css";

import { useState, CSSProperties } from "react";

interface GoalCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: { id: number; name: string; color: string }[];
  onAddCategory: (name: string, color: string) => void;
  onDeleteCategory: (id: number) => void;
}

export default function GoalCategoryModal({ isOpen, onClose, categories, onAddCategory, onDeleteCategory }: GoalCategoryModalProps) {
  const [newName, setNewName] = useState("");
  const [selectedColor, setSelectedColor] = useState("#3b82f6");

  if (!isOpen) return null;

  const styles: { [key: string]: CSSProperties } = {
    overlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(0, 0, 0, 0.8)",
      backdropFilter: "blur(12px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    },
    modal: {
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "32px",
      width: "100%",
      maxWidth: "450px",
      padding: "32px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    title: {
      fontSize: "24px",
      fontWeight: 700,
      color: "white",
      margin: 0,
    },
    form: {
      display: "flex",
      gap: "12px",
    },
    input: {
      flex: 1,
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid var(--border-glass)",
      borderRadius: "12px",
      padding: "12px 16px",
      color: "white",
      fontSize: "14px",
      outline: "none",
    },
    addBtn: {
      background: "var(--gradient-primary)",
      color: "white",
      border: "none",
      borderRadius: "12px",
      padding: "0 20px",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
    },
    list: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      maxHeight: "300px",
      overflowY: "auto",
      paddingRight: "8px",
    },
    item: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid var(--border-glass)",
      borderRadius: "12px",
      padding: "12px 16px",
    },
    deleteBtn: {
      background: "none",
      border: "none",
      color: "#ef4444",
      cursor: "pointer",
      fontSize: "16px",
      opacity: 0.7,
      transition: "opacity 0.2s",
    },
    hint: {
      fontSize: "11px",
      color: "var(--text-muted)",
      textAlign: "center",
      marginTop: "8px",
    }
  };

  const handleAdd = () => {
    if (newName.trim()) {
      onAddCategory(newName.trim(), selectedColor);
      setNewName("");
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="goal-category-modal">
        <header style={styles.header}>
          <h2 style={styles.title} className="goal-category-modal-title">Manage Categories</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "20px" }}>✕</button>
        </header>

        <div style={styles.form} className="goal-category-form">
          <input 
            style={styles.input}
            className="goal-category-input"
            placeholder="New category name..."
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd()}
          />
          <input
            type="color"
            style={{ width: "38px", height: "38px", border: "none", borderRadius: "8px", background: "none", cursor: "pointer" }}
            value={selectedColor}
            onChange={e => setSelectedColor(e.target.value)}
          />
          <button style={styles.addBtn} className="goal-category-add-btn" onClick={handleAdd}>Add</button>
        </div>



        <div style={styles.list} className="custom-scrollbar">
          {categories.map(cat => (
            <div key={cat.id} style={styles.item} className="goal-category-item">
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: cat.color }}></div>
                <span style={{ fontSize: "14px", color: "white" }}>{cat.name}</span>
              </div>
              <button 
                style={styles.deleteBtn} 
                onClick={() => onDeleteCategory(cat.id)}
                onMouseOver={e => e.currentTarget.style.opacity = "1"}
                onMouseOut={e => e.currentTarget.style.opacity = "0.7"}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>

        <p style={styles.hint}>Categories help you organize your long-term visions.</p>
      </div>
    </div>
  );
}
