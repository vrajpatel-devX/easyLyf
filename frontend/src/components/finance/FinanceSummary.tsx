"use client";

import React, { CSSProperties } from "react";

interface FinanceSummaryProps {
  summary: {
    income: number;
    expense: number;
    balance: number;
  };
}

export const FinanceSummary: React.FC<FinanceSummaryProps> = ({ summary }) => {
  const styles: { [key: string]: CSSProperties } = {
    container: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "20px",
    },
    card: {
      padding: "24px",
      borderRadius: "24px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      transition: "all 0.3s ease",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      background: "rgba(255, 255, 255, 0.03)",
    },
    balanceCard: {
      background: "linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)",
      borderColor: "rgba(99, 102, 241, 0.2)",
    },
    incomeCard: {
      background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%)",
      borderColor: "rgba(16, 185, 129, 0.2)",
    },
    expenseCard: {
      background: "linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(185, 28, 28, 0.1) 100%)",
      borderColor: "rgba(239, 68, 68, 0.2)",
    },
    info: {
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    label: {
      fontSize: "13px",
      fontWeight: 600,
      color: "#94a3b8",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },
    value: {
      fontSize: "28px",
      fontWeight: 800,
      color: "white",
      margin: 0,
    },
    trend: {
      fontSize: "12px",
      fontWeight: 600,
      display: "flex",
      alignItems: "center",
      gap: "4px",
      marginTop: "4px",
    },
    icon: {
      fontSize: "32px",
      opacity: 0.8,
    }
  };

  return (
    <div style={styles.container} className="finance-summary-grid">
      <div style={{ ...styles.card, ...styles.balanceCard }} className="hover-scale">
        <div style={styles.info}>
          <span style={styles.label}>Total Balance</span>
          <h2 style={styles.value} className="finance-summary-value">₹{summary.balance.toLocaleString()}</h2>
          <span style={{ ...styles.trend, color: "#a855f7" }}>✨ Net Worth</span>
        </div>
        <div style={styles.icon} className="finance-summary-icon">💰</div>
      </div>

      <div style={{ ...styles.card, ...styles.incomeCard }} className="hover-scale">
        <div style={styles.info}>
          <span style={styles.label}>Monthly Income</span>
          <h2 style={styles.value} className="finance-summary-value">₹{summary.income.toLocaleString()}</h2>
          <span style={{ ...styles.trend, color: "#10b981" }}>↑ Positive flow</span>
        </div>
        <div style={styles.icon} className="finance-summary-icon">📈</div>
      </div>

      <div style={{ ...styles.card, ...styles.expenseCard }} className="hover-scale">
        <div style={styles.info}>
          <span style={styles.label}>Monthly Expense</span>
          <h2 style={styles.value} className="finance-summary-value">₹{summary.expense.toLocaleString()}</h2>
          <span style={{ ...styles.trend, color: "#ef4444" }}>↓ Cash outflow</span>
        </div>
        <div style={styles.icon} className="finance-summary-icon">📉</div>
      </div>
    </div>
  );
};
