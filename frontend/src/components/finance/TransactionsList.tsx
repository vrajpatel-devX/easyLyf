"use client";

import React, { CSSProperties } from "react";

interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  transaction_date: string;
  payment_method?: string;
}

interface TransactionsListProps {
  transactions: Transaction[];
  loading: boolean;
  filter: "all" | "income" | "expense";
  onFilterChange: (filter: "all" | "income" | "expense") => void;
  onDelete: (id: number) => void;
}

export const TransactionsList: React.FC<TransactionsListProps> = ({ 
  transactions, 
  loading, 
  filter, 
  onFilterChange, 
  onDelete 
}) => {
  const styles: { [key: string]: CSSProperties } = {
    container: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "32px",
      padding: "24px 32px 32px 32px",
      display: "flex",
      flexDirection: "column",
      gap: "16px",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    title: {
      fontSize: "20px",
      fontWeight: 700,
      margin: 0,
    },
    filterTabs: {
      display: "flex",
      background: "rgba(255, 255, 255, 0.05)",
      padding: "4px",
      borderRadius: "12px",
      gap: "4px",
    },
    filterTab: {
      padding: "6px 16px",
      borderRadius: "8px",
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
      border: "none",
      transition: "all 0.2s ease",
    },
    list: {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      maxHeight: "480px", // Adjusted to a balanced height
      overflowY: "auto",
      paddingRight: "8px",
    },
    item: {
      display: "flex",
      alignItems: "center",
      padding: "16px",
      background: "rgba(255, 255, 255, 0.03)",
      borderRadius: "20px",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      gap: "16px",
      transition: "all 0.2s ease",
    },
    iconWrapper: {
      width: "48px",
      height: "48px",
      borderRadius: "14px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "20px",
    },
    details: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      gap: "2px",
    },
    itemTitle: {
      fontSize: "16px",
      fontWeight: 600,
    },
    itemMeta: {
      fontSize: "13px",
      color: "#94a3b8",
    },
    amount: {
      fontSize: "16px",
      fontWeight: 700,
      textAlign: "right",
    },
    date: {
      fontSize: "12px",
      color: "#64748b",
      marginBottom: "2px",
    },
    deleteBtn: {
      background: "transparent",
      border: "none",
      cursor: "pointer",
      fontSize: "18px",
      opacity: 0.3,
      transition: "opacity 0.2s",
      padding: "8px",
    }
  };

  return (
    <div style={styles.container} className="finance-transactions">
      <div style={styles.header} className="finance-transactions-header">
        <h3 style={styles.title}>Recent Activity</h3>
        <div style={styles.filterTabs} className="finance-filter-tabs">
          {(["all", "income", "expense"] as const).map(f => (
            <button 
              key={f}
              style={{
                ...styles.filterTab,
                background: filter === f ? "rgba(255, 255, 255, 0.1)" : "transparent",
                color: filter === f ? "white" : "#94a3b8",
              }}
              onClick={() => onFilterChange(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.list} className="custom-scrollbar finance-transaction-list">
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>Syncing your records...</div>
        ) : transactions.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", color: "#94a3b8", display: "flex", flexDirection: "column", gap: "12px", alignItems: "center" }}>
            <div style={{ fontSize: "48px" }}>💸</div>
            <h3 style={{ margin: 0, color: "white" }}>No activity yet</h3>
            <p style={{ margin: 0 }}>Start tracking to see your spending patterns here.</p>
          </div>
        ) : (
          transactions.map(t => (
            <div key={t.id} style={styles.item} className="hover-scale finance-transaction-item">
              <div style={{ 
                ...styles.iconWrapper, 
                background: t.type === "income" ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
                color: t.type === "income" ? "#10b981" : "#ef4444"
              }}
              className="finance-txn-icon"
              >
                {t.type === "income" ? "💰" : "💸"}
              </div>
              <div style={styles.details}>
                <div style={styles.itemTitle} className="finance-txn-title">{t.title}</div>
                <div style={styles.itemMeta} className="finance-txn-meta">{t.category} {t.payment_method ? `• ${t.payment_method}` : ""}</div>
              </div>
              <div style={{ textAlign: "right", marginRight: "12px" }}>
                <div style={styles.date} className="finance-txn-date">{new Date(t.transaction_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
                <div style={{ ...styles.amount, color: t.type === "income" ? "#10b981" : "#ef4444" }} className="finance-txn-amount">
                  {t.type === "income" ? "+" : "-"}₹{t.amount.toLocaleString()}
                </div>
              </div>
              <button 
                style={styles.deleteBtn}
                className="finance-txn-delete" 
                onClick={() => onDelete(t.id)}
                onMouseOver={(e) => e.currentTarget.style.opacity = "1"}
                onMouseOut={(e) => e.currentTarget.style.opacity = "0.3"}
              >
                🗑️
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
