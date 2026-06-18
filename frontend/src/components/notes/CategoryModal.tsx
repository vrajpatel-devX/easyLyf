"use client";

import { apiFetch } from "@/lib/api";
import { useState, CSSProperties } from "react";
import { Category } from "./types";

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onRefresh: () => void;
}

export default function CategoryModal({ isOpen, onClose, categories, onRefresh }: CategoryModalProps) {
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
          module: "notes"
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
      zIndex: 1100, // Higher than NoteModal
      backdropFilter: "blur(6px)",
    },
    modal: {
      background: "#1a1c2e", // Dark navy/black as in image
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "24px",
      width: "100%",
      maxWidth: "480px",
      padding: "24px",
      display: "flex",
      flexDirection: "column",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)",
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
      background: "transparent",
      border: "1.5px solid rgba(255, 255, 255, 0.8)",
      borderRadius: "8px",
      padding: "10px 16px",
      color: "white",
      fontSize: "14px",
      outline: "none",
    },
    addBtn: {
      background: "#4f46e5", // Matching image blue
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
    footer: {
      marginTop: "32px",
      textAlign: "center",
      fontSize: "12px",
      color: "rgba(255, 255, 255, 0.3)",
    },
    colorPicker: {
      width: "38px",
      height: "38px",
      border: "none",
      borderRadius: "4px",
      background: "none",
      cursor: "pointer",
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose} className="notes-modal-overlay">
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="notes-modal">
        <div style={styles.header}>
          <h2 style={styles.title}>Manage Categories</h2>
          <button style={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <div style={styles.divider}></div>

        <div style={styles.inputGroup}>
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

        <div style={styles.list}>
          {categories.map(cat => (
            <div key={cat.id} style={styles.item}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: cat.color }}></div>
                <span style={styles.itemName}>{cat.name}</span>
              </div>
              <button style={styles.deleteBtn} onClick={() => handleDelete(cat.id)}>
                🗑️
              </button>
            </div>
          ))}
        </div>

        <div style={styles.footer}>
          Note: Items used in notes cannot be recovered if deleted.
        </div>
      </div>
    </div>
  );
}
