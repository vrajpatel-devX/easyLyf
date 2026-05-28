"use client";

import React, { CSSProperties } from "react";

interface CategoryBreakdownProps {
  title: string;
  byCategory: { name: string, amount: number }[];
  totalAmount: number;
  hiddenCategories?: string[];
  onToggleVisibility?: (name: string) => void;
  accentColor?: string;
  maxHeight?: string;
}

const CATEGORY_META: Record<string, { icon: string, color: string }> = {
  "Housing": { icon: "🏠", color: "#3b82f6" },
  "Food": { icon: "🛒", color: "#8b5cf6" },
  "Food & Dining": { icon: "🛒", color: "#8b5cf6" },
  "Transport": { icon: "🚗", color: "#ef4444" },
  "Entertainment": { icon: "🎬", color: "#f59e0b" },
  "Bills": { icon: "📑", color: "#06b6d4" },
  "Shopping": { icon: "🛍️", color: "#ec4899" },
  "Salary": { icon: "💰", color: "#10b981" },
  "Freelance": { icon: "💻", color: "#6366f1" },
  "Investments": { icon: "📈", color: "#a855f7" },
  "Other": { icon: "📦", color: "#22c55e" },
  "Others": { icon: "📦", color: "#22c55e" },
};

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({
  title,
  byCategory,
  totalAmount,
  hiddenCategories = [],
  onToggleVisibility,
  accentColor = "var(--accent-purple)",
  maxHeight
}) => {
  const styles: { [key: string]: CSSProperties } = {
    container: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "32px",
      padding: "24px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    title: {
      fontSize: "18px",
      fontWeight: 700,
      margin: 0,
      color: "white",
    },
    period: {
      fontSize: "12px",
      fontWeight: 600,
      color: "#94a3b8",
      background: "rgba(255, 255, 255, 0.05)",
      padding: "4px 12px",
      borderRadius: "99px",
    },
    list: {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
      maxHeight: maxHeight || "252px",
      overflowY: "auto",
      paddingRight: "8px",
    },
    item: {
      display: "flex",
      alignItems: "center",
      gap: "16px",
      transition: "opacity 0.2s ease",
    },
    iconBox: {
      width: "44px",
      height: "44px",
      borderRadius: "12px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "20px",
    },
    mainInfo: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    nameRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-end",
    },
    name: {
      fontSize: "14px",
      fontWeight: 600,
      color: "white",
    },
    amount: {
      fontSize: "14px",
      fontWeight: 700,
      color: "white",
    },
    percentage: {
      fontSize: "12px",
      color: "#94a3b8",
      marginLeft: "8px",
    },
    progressBarBg: {
      height: "6px",
      background: "rgba(255, 255, 255, 0.05)",
      borderRadius: "3px",
      overflow: "hidden",
    },
    progressBar: {
      height: "100%",
      borderRadius: "3px",
      transition: "width 0.5s ease",
    },
    eyeIcon: {
      background: "none",
      border: "none",
      cursor: "pointer",
      padding: "4px",
      display: "flex",
      alignItems: "center",
      color: "#94a3b8",
      opacity: 0.6,
      transition: "all 0.2s ease",
    }
  };

  return (
    <div style={styles.container} className="finance-category-breakdown">
      <div style={styles.header}>
        <h3 style={styles.title} className="finance-cat-title">{title}</h3>
        <div style={styles.period}>Monthly</div>
      </div>

      <div style={styles.list} className="custom-scrollbar">
        {byCategory && byCategory.length > 0 ? (
          byCategory.map((cat) => {
            const meta = CATEGORY_META[cat.name] || CATEGORY_META["Other"];
            const percentage = totalAmount > 0 ? Math.round((cat.amount / totalAmount) * 100) : 0;
            const isHidden = hiddenCategories.includes(cat.name);

            return (
              <div key={cat.name} style={{ ...styles.item, opacity: isHidden ? 0.4 : 1 }}>
                <div style={{ ...styles.iconBox, background: `${meta.color}20`, color: meta.color }} className="finance-cat-icon-box">
                  {meta.icon}
                </div>
                <div style={styles.mainInfo}>
                  <div style={styles.nameRow}>
                    <div>
                      <span style={styles.name}>{cat.name}</span>
                      <span style={styles.percentage}>{percentage}%</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={styles.amount}>₹{cat.amount.toLocaleString()}</span>
                      <button
                        style={styles.eyeIcon}
                        onClick={() => onToggleVisibility?.(cat.name)}
                        onMouseOver={(e) => e.currentTarget.style.opacity = "1"}
                        onMouseOut={(e) => e.currentTarget.style.opacity = isHidden ? "1" : "0.6"}
                      >
                        {isHidden ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        )}
                      </button>
                    </div>
                  </div>
                  <div style={styles.progressBarBg}>
                    <div
                      style={{
                        ...styles.progressBar,
                        width: `${percentage}%`,
                        backgroundColor: meta.color,
                        boxShadow: `0 0 10px ${meta.color}40`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>📊</div>
            <p style={{ margin: 0, fontSize: "14px" }}>No data to display yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
