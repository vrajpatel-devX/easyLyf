"use client";

import React, { CSSProperties } from "react";

interface TransactionModalProps {
  show: boolean;
  onClose: () => void;
  newTransaction: any;
  setNewTransaction: (t: any) => void;
  categories: any[];
  paymentMethods: any[];
  onSave: () => void;
  onEditMeta: (type: "category" | "payment_method") => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  show,
  onClose,
  newTransaction,
  setNewTransaction,
  categories,
  paymentMethods,
  onSave,
  onEditMeta
}) => {
  if (!show) return null;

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
    },
    modal: {
      background: "#111111",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "32px",
      padding: "40px",
      width: "100%",
      maxWidth: "500px",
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
      fontWeight: 800,
      margin: 0,
      color: "white",
    },
    form: {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
    },
    formGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
    },
    label: {
      fontSize: "13px",
      fontWeight: 600,
      color: "#94a3b8",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },
    input: {
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "14px",
      padding: "12px 16px",
      color: "white",
      fontSize: "15px",
      outline: "none",
      transition: "border-color 0.2s ease",
    },
    row: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "16px",
    },
    actionLabel: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    editBtn: {
      background: "transparent",
      border: "none",
      color: "#10b981",
      fontSize: "12px",
      fontWeight: 600,
      cursor: "pointer",
    },
    saveBtn: {
      background: "white",
      color: "black",
      border: "none",
      borderRadius: "14px",
      padding: "14px",
      fontSize: "16px",
      fontWeight: 700,
      cursor: "pointer",
      marginTop: "12px",
      transition: "transform 0.2s ease",
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose} className="finance-modal-overlay">
      <div style={styles.modal} onClick={e => e.stopPropagation()} className="finance-modal">
        <div style={styles.header}>
          <h2 style={styles.title} className="finance-modal-title">New Record</h2>
          <button style={{ background: "transparent", border: "none", color: "white", fontSize: "20px", cursor: "pointer" }} onClick={onClose}>✕</button>
        </div>
        
        <div style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Transaction Title</label>
            <input 
              style={styles.input}
              placeholder="e.g. Starbucks Coffee" 
              value={newTransaction.title}
              onChange={e => setNewTransaction({...newTransaction, title: e.target.value})}
            />
          </div>

          <div style={styles.row} className="finance-form-row">
            <div style={styles.formGroup}>
              <label style={styles.label}>Amount (₹)</label>
              <input 
                style={styles.input}
                type="number" 
                placeholder="0.00" 
                value={newTransaction.amount || ""}
                onChange={e => setNewTransaction({...newTransaction, amount: parseFloat(e.target.value) || 0})}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Date</label>
              <input 
                style={styles.input}
                type="date" 
                value={newTransaction.transaction_date}
                onChange={e => setNewTransaction({...newTransaction, transaction_date: e.target.value})}
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Type</label>
            <select 
              style={styles.input}
              value={newTransaction.type}
              onChange={e => setNewTransaction({...newTransaction, type: e.target.value as any})}
            >
              <option value="expense" style={{ background: "#111111", color: "white" }}>Expense</option>
              <option value="income" style={{ background: "#111111", color: "white" }}>Income</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <div style={styles.actionLabel}>
              <label style={styles.label}>Category</label>
              <button style={styles.editBtn} onClick={() => onEditMeta("category")}>+ Edit List</button>
            </div>
            <select 
              style={styles.input}
              value={newTransaction.category}
              onChange={e => setNewTransaction({...newTransaction, category: e.target.value})}
            >
              {categories.map(c => (
                <option key={c.id} value={c.name} style={{ background: "#111111", color: "white" }}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <div style={styles.actionLabel}>
              <label style={styles.label}>Payment Method</label>
              <button style={styles.editBtn} onClick={() => onEditMeta("payment_method")}>+ Edit List</button>
            </div>
            <select 
              style={styles.input}
              value={newTransaction.payment_method}
              onChange={e => setNewTransaction({...newTransaction, payment_method: e.target.value})}
            >
              {paymentMethods.map(pm => (
                <option key={pm.id} value={pm.name} style={{ background: "#111111", color: "white" }}>
                  {pm.name}
                </option>
              ))}
            </select>
          </div>

          <button 
            style={styles.saveBtn} 
            onClick={onSave}
            onMouseOver={(e) => e.currentTarget.style.transform = "scale(1.02)"}
            onMouseOut={(e) => e.currentTarget.style.transform = "scale(1)"}
          >
            Save Transaction
          </button>
        </div>
      </div>
    </div>
  );
};
