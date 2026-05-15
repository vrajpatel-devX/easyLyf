"use client";

import { useState, CSSProperties } from "react";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (task: any) => void;
}

export default function TaskModal({ isOpen, onClose, onCreate }: TaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!title.trim()) return;
    onCreate({ title, description, priority });
    setTitle("");
    setDescription("");
    setPriority("medium");
  };

  const styles: { [key: string]: CSSProperties } = {
    overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0, 0, 0, 0.8)",
      backdropFilter: "blur(12px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    },
    modal: {
      background: "#1e293b",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "32px",
      width: "100%",
      maxWidth: "480px",
      padding: "32px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
    },
    formField: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    label: {
      fontSize: "12px",
      fontWeight: 700,
      color: "#94a3b8",
      textTransform: "uppercase",
      letterSpacing: "1px",
    },
    input: {
      background: "#0f172a",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "16px",
      padding: "16px",
      color: "white",
      fontSize: "15px",
      outline: "none",
    },
    select: {
      background: "#0f172a",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "16px",
      padding: "16px",
      color: "white",
      fontSize: "15px",
      outline: "none",
      cursor: "pointer",
    },
    modalFooter: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "12px",
      marginTop: "8px",
    },
    cancelBtn: {
      padding: "12px 24px",
      borderRadius: "99px",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      background: "none",
      color: "#cbd5e1",
      fontWeight: 600,
      cursor: "pointer",
    },
    createBtn: {
      padding: "12px 24px",
      borderRadius: "99px",
      border: "none",
      background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
      color: "white",
      fontWeight: 600,
      cursor: "pointer",
      boxShadow: "0 4px 12px rgba(99, 102, 241, 0.3)",
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ fontSize: "24px", fontWeight: 700, margin: 0 }}>New Task</h2>
        <div style={styles.formField}>
          <label style={styles.label}>Task Title</label>
          <input
            style={styles.input}
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>
        <div style={styles.formField}>
          <label style={styles.label}>Description</label>
          <input
            style={styles.input}
            placeholder="Add some context..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div style={styles.formField}>
          <label style={styles.label}>Priority</label>
          <select
            style={styles.select}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>
        <div style={styles.modalFooter}>
          <button style={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={styles.createBtn} onClick={handleSubmit}>Create Task</button>
        </div>
      </div>
    </div>
  );
}
