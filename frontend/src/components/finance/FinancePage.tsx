"use client";

import { apiFetch } from "@/lib/api";
import { useState, useEffect, useCallback, CSSProperties } from "react";
import { useCachedFetch } from "@/lib/useCachedFetch";
import { FinanceSummary } from "./FinanceSummary";
import { CategoryBreakdown } from "./CategoryBreakdown";
import { TransactionsList } from "./TransactionsList";
import { TransactionModal } from "./TransactionModal";
import { MetaModal } from "./MetaModal";
import "./finance-mobile.css";

const API_BASE = "http://127.0.0.1:8000";

interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  transaction_date: string;
  payment_method?: string;
  notes?: string;
}

interface Summary {
  income: number;
  expense: number;
  balance: number;
  count: number;
  expense_by_category: { name: string, amount: number }[];
  income_by_category: { name: string, amount: number }[];
}

interface MetaItem {
  id: number;
  name: string;
}

const DEFAULT_SUMMARY: Summary = {
  income: 0,
  expense: 0,
  balance: 0,
  count: 0,
  expense_by_category: [],
  income_by_category: []
};

export default function FinancePage() {
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [showModal, setShowModal] = useState(false);
  const [showMetaModal, setShowMetaModal] = useState<"category" | "payment_method" | null>(null);
  const [hiddenCategories, setHiddenCategories] = useState<string[]>([]);

  const [newTransaction, setNewTransaction] = useState({
    title: "",
    amount: 0,
    type: "expense" as "income" | "expense",
    category: "",
    payment_method: "",
    transaction_date: new Date().toISOString().split('T')[0],
    notes: ""
  });

  const [newMetaName, setNewMetaName] = useState("");

  const fetchTransactionsRaw = useCallback(async (): Promise<Transaction[]> => {
    const transUrl = filter === "all"
      ? `${API_BASE}/api/transactions/`
      : `${API_BASE}/api/transactions/?type=${filter}`;
    const res = await apiFetch(transUrl);
    if (!res.ok) throw new Error("Failed to fetch transactions");
    return res.json();
  }, [filter]);

  const fetchSummaryRaw = useCallback(async (): Promise<Summary> => {
    const res = await apiFetch(`${API_BASE}/api/transactions/summary/month`);
    if (!res.ok) throw new Error("Failed to fetch summary");
    return res.json();
  }, []);

  const fetchFinanceCategoriesRaw = useCallback(async (): Promise<MetaItem[]> => {
    const res = await apiFetch(`${API_BASE}/api/finance/meta/categories`);
    if (!res.ok) throw new Error("Failed to fetch categories");
    return res.json();
  }, []);

  const fetchPaymentMethodsRaw = useCallback(async (): Promise<MetaItem[]> => {
    const res = await apiFetch(`${API_BASE}/api/finance/meta/payment-methods`);
    if (!res.ok) throw new Error("Failed to fetch payment methods");
    return res.json();
  }, []);

  const { data: transactions = [], isLoading: loading, revalidate: revalidateTransactions } = useCachedFetch<Transaction[]>(`transactions:${filter}`, fetchTransactionsRaw);
  const { data: summary = DEFAULT_SUMMARY, revalidate: revalidateSummary } = useCachedFetch<Summary>("finance-summary", fetchSummaryRaw);
  const { data: categories = [], revalidate: revalidateCategories } = useCachedFetch<MetaItem[]>("finance-categories", fetchFinanceCategoriesRaw);
  const { data: paymentMethods = [], revalidate: revalidatePaymentMethods } = useCachedFetch<MetaItem[]>("finance-payment-methods", fetchPaymentMethodsRaw);

  const fetchData = useCallback(() => {
    revalidateTransactions();
    revalidateSummary();
    revalidateCategories();
    revalidatePaymentMethods();
  }, [revalidateTransactions, revalidateSummary, revalidateCategories, revalidatePaymentMethods]);

  useEffect(() => {
    if (categories.length > 0) {
      setNewTransaction(prev => prev.category ? prev : { ...prev, category: categories[0].name });
    }
  }, [categories]);

  useEffect(() => {
    if (paymentMethods.length > 0) {
      setNewTransaction(prev => prev.payment_method ? prev : { ...prev, payment_method: paymentMethods[0].name });
    }
  }, [paymentMethods]);

  const handleCreateTransaction = () => {
    if (!newTransaction.title || newTransaction.amount <= 0) return;

    const payload = newTransaction;
    setNewTransaction({
      title: "",
      amount: 0,
      type: "expense",
      category: categories[0]?.name || "",
      payment_method: paymentMethods[0]?.name || "",
      transaction_date: new Date().toISOString().split('T')[0],
      notes: ""
    });
    setShowModal(false);

    apiFetch(`${API_BASE}/api/transactions/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to create transaction");
        fetchData();
      })
      .catch((err) => {
        console.error("Failed to create transaction:", err);
        window.alert("Failed to create transaction. Please try again.");
      });
  };

  const deleteTransaction = async (id: number) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;
    try {
      const res = await apiFetch(`${API_BASE}/api/transactions/${id}`, {
        method: "DELETE",
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error("Failed to delete transaction:", err);
    }
  };

  const handleAddMeta = async () => {
    if (!newMetaName.trim() || !showMetaModal) return;
    const endpoint = showMetaModal === "category" ? "categories" : "payment-methods";
    try {
      const res = await apiFetch(`${API_BASE}/api/finance/meta/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newMetaName }),
      });
      if (res.ok) {
        setNewMetaName("");
        fetchData();
      }
    } catch (err) {
      console.error("Failed to add meta item:", err);
    }
  };

  const handleDeleteMeta = async (id: number) => {
    if (!showMetaModal) return;
    const endpoint = showMetaModal === "category" ? "categories" : "payment-methods";
    try {
      const res = await apiFetch(`${API_BASE}/api/finance/meta/${endpoint}/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchData();
      } else {
        const data = await res.json();
        alert(data.detail || "Failed to delete item");
      }
    } catch (err) {
      console.error("Failed to delete meta item:", err);
    }
  };

  const toggleCategoryVisibility = (name: string) => {
    setHiddenCategories(prev => 
      prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]
    );
  };

  const filteredTransactions = transactions.filter(t => !hiddenCategories.includes(t.category));

  const styles: { [key: string]: CSSProperties } = {
    page: {
      padding: "40px",
      height: "100%",
      background: "#000000",
      color: "white",
      display: "flex",
      flexDirection: "column",
      gap: "32px",
      overflowY: "auto",
      fontFamily: "system-ui, -apple-system, sans-serif",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    titleWrapper: {
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    title: {
      fontSize: "32px",
      fontWeight: 800,
      background: "linear-gradient(135deg, #fff 0%, #94a3b8 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      margin: 0,
    },
    subtitle: {
      fontSize: "14px",
      color: "#94a3b8",
    },
    actions: {
      display: "flex",
      gap: "12px",
    },
    btn: {
      padding: "12px 24px",
      borderRadius: "99px",
      fontWeight: 700,
      fontSize: "14px",
      cursor: "pointer",
      border: "none",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      transition: "all 0.2s ease",
    },
    primaryBtn: {
      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
      color: "white",
      boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
    },
    secondaryBtn: {
      background: "rgba(255, 255, 255, 0.05)",
      color: "white",
      border: "1px solid rgba(255, 255, 255, 0.1)",
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "340px 1fr",
      gap: "32px",
      flex: 1,
    },
    mainSection: {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
    },
    sidebarSection: {
      display: "flex",
      flexDirection: "column",
      gap: "32px",
    }
  };

  return (
    <div style={styles.page} className="custom-scrollbar finance-page">
      <div style={styles.header} className="finance-header">
        <div style={styles.titleWrapper}>
          <h1 style={styles.title}>Finance Center</h1>
        </div>
        <div style={styles.actions} className="finance-actions">
          <button style={{ ...styles.btn, ...styles.secondaryBtn }} onClick={() => alert("Vision feature coming soon!")}>
            <span>📷</span> Scan Receipt
          </button>
          <button style={{ ...styles.btn, ...styles.primaryBtn }} onClick={() => setShowModal(true)}>
            <span>➕</span> Add Record
          </button>
        </div>
      </div>

      <FinanceSummary summary={summary} />

      <div style={styles.grid} className="finance-grid">
        <div style={styles.sidebarSection} className="finance-sidebar">
          <CategoryBreakdown 
            title="Expense Categories"
            byCategory={summary.expense_by_category} 
            totalAmount={summary.expense} 
            hiddenCategories={hiddenCategories}
            onToggleVisibility={toggleCategoryVisibility}
            maxHeight="172px"
          />
          <CategoryBreakdown 
            title="Income Categories"
            byCategory={summary.income_by_category} 
            totalAmount={summary.income} 
            hiddenCategories={hiddenCategories}
            onToggleVisibility={toggleCategoryVisibility}
            accentColor="#10b981"
            maxHeight="172px"
          />
        </div>

        <div style={styles.mainSection} className="finance-main">
          <TransactionsList 
            transactions={filteredTransactions}
            loading={loading}
            filter={filter}
            onFilterChange={setFilter}
            onDelete={deleteTransaction}
          />
        </div>
      </div>

      <TransactionModal 
        show={showModal}
        onClose={() => setShowModal(false)}
        newTransaction={newTransaction}
        setNewTransaction={setNewTransaction}
        categories={categories}
        paymentMethods={paymentMethods}
        onSave={handleCreateTransaction}
        onEditMeta={setShowMetaModal}
      />

      <MetaModal 
        type={showMetaModal}
        onClose={() => setShowMetaModal(null)}
        newMetaName={newMetaName}
        setNewMetaName={setNewMetaName}
        onAdd={handleAddMeta}
        items={showMetaModal === "category" ? categories : paymentMethods}
        onDelete={handleDeleteMeta}
      />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
        .hover-scale:hover { transform: translateY(-2px); }
      `}</style>
    </div>
  );
}
