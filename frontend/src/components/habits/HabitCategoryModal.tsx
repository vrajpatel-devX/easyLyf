"use client";

import { apiFetch } from "@/lib/api";
import "./mobile-view.css";

import { useState, CSSProperties } from "react";

interface Category {
  id?: number;
  name: string;
  color: string;
  count?: number;
}

interface HabitCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onRefresh: () => void;
}

export default function HabitCategoryModal({ isOpen, onClose, categories, onRefresh }: HabitCategoryModalProps) {
  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState("#3b82f6");

  if (!isOpen) return null;

  const handleAdd = async () => {
    if (!newCatName.trim()) return;
    try {
      const response = await apiFetch("http://127.0.0.1:8000/api/categories/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCatName,
          color: newCatColor,
          module: "habits"
        })
      });
      if (response.ok) {
        setNewCatName("");
        onRefresh();
      }
    } catch (error) {
      console.error("Error adding category:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!id) return;
    try {
      await apiFetch(`http://127.0.0.1:8000/api/categories/${id}`, { method: "DELETE" });
      onRefresh();
    } catch (error) {
      console.error("Error deleting category:", error);
    }
  };

  const styles: { [key: string]: CSSProperties } = {
    overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1100,
      backdropFilter: "blur(6px)",
      animation: "fadeIn 0.2s ease",
    },
    modal: {
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "24px",
      width: "100%",
      maxWidth: "480px",
      padding: "24px",
      display: "flex",
      flexDirection: "column",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
      animation: "slideUp 0.3s ease",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "20px",
    },
    title: {
      fontSize: "20px",
      fontWeight: 700,
      color: "white",
      margin: 0,
    },
    closeBtn: {
      background: "none",
      border: "none",
      color: "rgba(255, 255, 255, 0.4)",
      fontSize: "24px",
      cursor: "pointer",
      padding: 0,
    },
    divider: {
      height: "1px",
      backgroundColor: "rgba(255, 255, 255, 0.05)",
      width: "100%",
      marginBottom: "24px",
    },
    inputGroup: {
      display: "flex",
      gap: "12px",
      marginBottom: "24px",
    },
    input: {
      flex: 1,
      background: "var(--bg-primary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "8px",
      padding: "10px 16px",
      color: "white",
      fontSize: "14px",
      outline: "none",
    },
    addBtn: {
      background: "var(--gradient-primary)",
      color: "white",
      border: "none",
      padding: "0 24px",
      borderRadius: "12px",
      fontWeight: 700,
      cursor: "pointer",
      fontSize: "14px",
    },
    list: {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      maxHeight: "300px",
      overflowY: "auto",
      paddingRight: "4px",
    },
    item: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      background: "rgba(255, 255, 255, 0.03)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "12px",
      padding: "16px 20px",
      transition: "all 0.2s",
    },
    itemName: {
      fontSize: "16px",
      color: "white",
      fontWeight: 500,
    },
    deleteBtn: {
      background: "none",
      border: "none",
      color: "rgba(255, 255, 255, 0.3)",
      cursor: "pointer",
      fontSize: "18px",
      padding: "4px",
    },
    colorPicker: {
      width: "38px",
      height: "38px",
      border: "none",
      borderRadius: "8px",
      background: "none",
      cursor: "pointer",
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="habit-category-modal">
        <div style={styles.header}>
          <h2 style={styles.title}>Manage Categories</h2>
          <button style={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <div style={styles.divider}></div>

        <div style={styles.inputGroup} className="habit-category-input-group">
          <input
            style={styles.input}
            placeholder="New category name..."
            value={newCatName}
            onChange={e => setNewCatName(e.target.value)}
          />
          <input
            type="color"
            style={styles.colorPicker}
            value={newCatColor}
            onChange={e => setNewCatColor(e.target.value)}
          />
          <button style={styles.addBtn} onClick={handleAdd}>Add</button>
        </div>

        <div style={styles.list} className="custom-scrollbar">
          {categories.filter(c => c.name !== "All").map(cat => (
            <div key={cat.id || cat.name} style={styles.item}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: cat.color }}></div>
                <span style={styles.itemName}>{cat.name}</span>
              </div>
              {cat.id && (
                <button style={styles.deleteBtn} onClick={() => handleDelete(cat.id!)}>
                  🗑️
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
