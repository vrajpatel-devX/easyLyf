"use client";

import { useState } from "react";

interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
  paymentMethod: string;
}

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 1, title: "Salary", amount: 50000, type: "income", category: "Salary", date: "2024-05-01", paymentMethod: "Bank Transfer" },
  { id: 2, title: "Groceries", amount: 450, type: "expense", category: "Food", date: "2024-05-02", paymentMethod: "UPI" },
  { id: 3, title: "Internet Bill", amount: 999, type: "expense", category: "Bills", date: "2024-05-02", paymentMethod: "Card" },
  { id: 4, title: "Freelance Project", amount: 15000, type: "income", category: "Other", date: "2024-05-03", paymentMethod: "Bank Transfer" },
  { id: 5, title: "Bus Fare", amount: 20, type: "expense", category: "Transport", date: "2024-05-03", paymentMethod: "Cash" },
  { id: 6, title: "Dinner at Taj", amount: 2500, type: "expense", category: "Food", date: "2024-05-04", paymentMethod: "Card" },
];

export default function FinancePage() {
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");

  const filteredTransactions = MOCK_TRANSACTIONS.filter(t => 
    filter === "all" ? true : t.type === filter
  );

  const totalIncome = MOCK_TRANSACTIONS.filter(t => t.type === "income").reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = MOCK_TRANSACTIONS.filter(t => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const [showModal, setShowModal] = useState(false);

  return (
    <div className="finance-page">
      <div className="finance-header">
        <div>
          <h1>Finance</h1>
          <p className="subtitle">Manage your money and tracking spending</p>
        </div>
        <div className="finance-actions">
          <button className="scan-receipt-btn">
            <span className="icon">📷</span> Scan Receipt
          </button>
          <button className="add-transaction-btn" onClick={() => setShowModal(true)}>
            <span className="icon">➕</span> Add Record
          </button>
        </div>
      </div>

      <div className="finance-grid">
        {/* ... existing grid content ... */}
        <div className="summary-cards">
          <div className="stat-card balance">
            <div className="stat-info">
              <span className="stat-label">Total Balance</span>
              <h2 className="stat-value">₹{balance.toLocaleString()}</h2>
              <span className="stat-trend positive">↑ 12% from last month</span>
            </div>
            <div className="stat-icon">💰</div>
          </div>

          <div className="stat-card income">
            <div className="stat-info">
              <span className="stat-label">Monthly Income</span>
              <h2 className="stat-value">₹{totalIncome.toLocaleString()}</h2>
              <span className="stat-trend positive">↑ 5% from last month</span>
            </div>
            <div className="stat-icon">📈</div>
          </div>

          <div className="stat-card expense">
            <div className="stat-info">
              <span className="stat-label">Monthly Expense</span>
              <h2 className="stat-value">₹{totalExpense.toLocaleString()}</h2>
              <span className="stat-trend negative">↓ 3% from last month</span>
            </div>
            <div className="stat-icon">📉</div>
          </div>
        </div>

        {/* Charts / Insights Placeholder */}
        <div className="finance-insights">
          <div className="insight-card">
            <h3>Spending by Category</h3>
            <div className="category-list">
              <div className="category-item">
                <div className="category-info">
                  <span className="category-color" style={{ background: "var(--accent-blue)" }}></span>
                  <span className="category-name">Food</span>
                </div>
                <span className="category-percent">45%</span>
              </div>
              <div className="category-item">
                <div className="category-info">
                  <span className="category-color" style={{ background: "var(--accent-purple)" }}></span>
                  <span className="category-name">Bills</span>
                </div>
                <span className="category-percent">25%</span>
              </div>
              <div className="category-item">
                <div className="category-info">
                  <span className="category-color" style={{ background: "var(--accent-green)" }}></span>
                  <span className="category-name">Transport</span>
                </div>
                <span className="category-percent">15%</span>
              </div>
              <div className="category-item">
                <div className="category-info">
                  <span className="category-color" style={{ background: "var(--accent-orange)" }}></span>
                  <span className="category-name">Other</span>
                </div>
                <span className="category-percent">15%</span>
              </div>
            </div>
          </div>

          <div className="insight-card">
            <h3>AI Savings Tip</h3>
            <div className="ai-tip">
              <div className="tip-icon">🤖</div>
              <p>You spent 15% more on <b>Dining Out</b> this week than usual. Try cooking at home to save around ₹2,000 this month!</p>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="transactions-container">
          <div className="section-header">
            <h3>Recent Transactions</h3>
            <div className="filter-tabs">
              <button 
                className={`filter-tab ${filter === "all" ? "active" : ""}`}
                onClick={() => setFilter("all")}
              >All</button>
              <button 
                className={`filter-tab ${filter === "income" ? "active" : ""}`}
                onClick={() => setFilter("income")}
              >Income</button>
              <button 
                className={`filter-tab ${filter === "expense" ? "active" : ""}`}
                onClick={() => setFilter("expense")}
              >Expense</button>
            </div>
          </div>

          <div className="transactions-list">
            {filteredTransactions.map(t => (
              <div key={t.id} className="transaction-item">
                <div className="t-icon-wrapper">
                  <span className="t-icon">
                    {t.category === "Food" ? "🍔" : 
                     t.category === "Salary" ? "💵" : 
                     t.category === "Bills" ? "📑" : 
                     t.category === "Transport" ? "🚌" : "📦"}
                  </span>
                </div>
                <div className="t-details">
                  <div className="t-title">{t.title}</div>
                  <div className="t-meta">{t.category} • {t.paymentMethod}</div>
                </div>
                <div className="t-date">{t.date}</div>
                <div className={`t-amount ${t.type}`}>
                  {t.type === "income" ? "+" : "-"}₹{t.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Mockup */}
      {showModal && (
        <div className="finance-modal-overlay">
          <div className="finance-modal">
            <div className="modal-header">
              <h2>Add Transaction</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Title</label>
                <input type="text" placeholder="e.g. Netflix Subscription" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Amount (₹)</label>
                  <input type="number" placeholder="0.00" />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Category</label>
                <select>
                  <option>Food</option>
                  <option>Transport</option>
                  <option>Bills</option>
                  <option>Salary</option>
                  <option>Entertainment</option>
                  <option>Other</option>
                </select>
              </div>
              <button className="submit-btn" onClick={() => setShowModal(false)}>Save Transaction</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
