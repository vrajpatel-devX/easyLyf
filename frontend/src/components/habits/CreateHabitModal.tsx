"use client";

import "./mobile-view.css";

import { useState, CSSProperties } from "react";

interface Category {
  name: string;
  color: string;
}

interface CreateHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (habit: any) => void;
  categories: Category[];
  onEditCategories: () => void;
}

export default function CreateHabitModal({ isOpen, onClose, onCreate, categories, onEditCategories }: CreateHabitModalProps) {
  const [name, setName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(categories[1]?.name || "");
  const [selectedColor, setSelectedColor] = useState(categories[1]?.color || "#3b82f6");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [skipDays, setSkipDays] = useState<number[]>([]);

  const weekDays = [
    { label: "M", value: 0 },
    { label: "T", value: 1 },
    { label: "W", value: 2 },
    { label: "T", value: 3 },
    { label: "F", value: 4 },
    { label: "S", value: 5 },
    { label: "S", value: 6 }
  ];

  if (!isOpen) return null;

  const styles: { [key: string]: CSSProperties } = {
    overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0, 0, 0, 0.8)",
      backdropFilter: "blur(8px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      animation: "fadeIn 0.3s ease",
    },
    modal: {
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "32px",
      width: "100%",
      maxWidth: "500px",
      padding: "40px",
      display: "flex",
      flexDirection: "column",
      gap: "32px",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
      animation: "slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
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
    closeBtn: {
      background: "none",
      border: "none",
      color: "var(--text-muted)",
      cursor: "pointer",
      fontSize: "20px",
    },
    form: {
      display: "flex",
      flexDirection: "column",
      gap: "24px",
    },
    field: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    label: {
      fontSize: "14px",
      fontWeight: 600,
      color: "var(--text-secondary)",
    },
    input: {
      background: "var(--bg-primary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "16px",
      padding: "16px",
      color: "white",
      fontSize: "15px",
      outline: "none",
      transition: "border-color 0.2s",
    },
    fieldHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "8px",
    },
    editLink: {
      color: "var(--accent-purple)",
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
      background: "none",
      border: "none",
      padding: 0,
    },
    selectBox: {
      background: "var(--bg-primary)",
      border: "1px solid #d4ff00", // Yellow-green border as in image
      borderRadius: "20px",
      padding: "16px 20px",
      color: "white",
      fontSize: "16px",
      fontWeight: 600,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      cursor: "pointer",
      position: "relative",
    },
    arrow: {
      fontSize: "12px",
      transition: "transform 0.3s",
    },
    dropdownMenu: {
      position: "absolute",
      top: "100%",
      left: 0,
      right: 0,
      marginTop: "8px",
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "20px",
      overflow: "hidden",
      zIndex: 10,
      boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
    },
    dropdownItem: {
      padding: "12px 20px",
      color: "var(--text-secondary)",
      fontSize: "14px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "10px",
      transition: "all 0.2s",
    },
    footer: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "12px",
      marginTop: "8px",
    },
    daysContainer: {
      display: "flex",
      gap: "8px",
      justifyContent: "space-between",
      marginTop: "4px"
    },
    dayToggle: {
      width: "36px",
      height: "36px",
      borderRadius: "50%",
      border: "1px solid var(--border-glass)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: 600,
      transition: "all 0.2s"
    },
    cancelBtn: {
      padding: "12px 28px",
      borderRadius: "99px",
      border: "1px solid var(--border-glass)",
      background: "none",
      color: "var(--text-secondary)",
      fontWeight: 600,
      cursor: "pointer",
    },
    createBtn: {
      padding: "12px 28px",
      borderRadius: "99px",
      border: "none",
      background: "var(--gradient-primary)",
      color: "white",
      fontWeight: 600,
      cursor: "pointer",
      boxShadow: "var(--shadow-glow)",
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onCreate({
      id: Date.now(),
      name,
      category: selectedCategory,
      color: selectedColor,
      progress: [false, false, false, false, false, false, false],
      streak: 0,
      skip_days: skipDays
    });

    setName("");
    setSkipDays([]);
    onClose();
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="habit-create-modal">
        <header style={styles.header}>
          <h2 style={styles.title} className="habit-create-modal-title">Create New Habit</h2>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </header>

        <form style={styles.form} onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>HABIT NAME</label>
            <input
              style={styles.input}
              className="habit-create-modal-input"
              value={name}
              onChange={e => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div style={styles.field}>
            <div style={styles.fieldHeader}>
              <label style={styles.label}>CATEGORY</label>
              <button
                type="button"
                style={styles.editLink}
                onClick={(e) => { e.stopPropagation(); onEditCategories(); }}
              >
                Edit
              </button>
            </div>
            <div
              style={styles.selectBox}
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <span>{selectedCategory}</span>
              <span style={{ ...styles.arrow, transform: isDropdownOpen ? "rotate(180deg)" : "rotate(0)" }}>▼</span>

              {isDropdownOpen && (
                <div style={styles.dropdownMenu}>
                  {categories.filter(c => c.name !== "All").map(cat => (
                    <div
                      key={cat.name}
                      style={{
                        ...styles.dropdownItem,
                        background: selectedCategory === cat.name ? "rgba(255, 255, 255, 0.05)" : "transparent",
                        color: selectedCategory === cat.name ? "white" : "var(--text-secondary)"
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCategory(cat.name);
                        setSelectedColor(cat.color);
                        setIsDropdownOpen(false);
                      }}
                    >
                      <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: cat.color }}></span>
                      {cat.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={styles.field}>
            <div style={styles.fieldHeader}>
              <label style={styles.label}>IGNORE DAYS (SKIP)</label>
            </div>
            <div style={styles.daysContainer}>
              {weekDays.map(day => {
                const isSelected = skipDays.includes(day.value);
                return (
                  <div
                    key={day.value}
                    style={{
                      ...styles.dayToggle,
                      background: isSelected ? "var(--gradient-primary)" : "var(--bg-primary)",
                      color: isSelected ? "white" : "var(--text-secondary)",
                      borderColor: isSelected ? "transparent" : "var(--border-glass)"
                    }}
                    onClick={() => {
                      if (isSelected) {
                        setSkipDays(skipDays.filter(d => d !== day.value));
                      } else {
                        setSkipDays([...skipDays, day.value]);
                      }
                    }}
                  >
                    {day.label}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={styles.footer} className="habit-create-modal-footer">
            <button type="button" style={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={styles.createBtn}>Create Habit</button>
          </div>
        </form>
      </div>
    </div>
  );
}
