"use client";

import { useState, CSSProperties } from "react";
import GoalCard from "./GoalCard";
import GoalsSidebar from "./GoalsSidebar";
import CreateGoalPage from "./CreateGoalPage";
import GoalCategoryModal from "./GoalCategoryModal";
import GoalDetailPage from "./GoalDetailPage";

interface Goal {
  id: number;
  title: string;
  description?: string;
  category: string;
  progress: number;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  color: string;
  milestones: { text: string; completed: boolean }[];
  milestoneGroups: any[];
  notes?: string;
  updatedAt?: string;
}

interface MetaCategory {
  id: number;
  name: string;
  color: string;
}

export default function GoalsPage() {
  const [isCreating, setIsCreating] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [isEditCategoriesOpen, setIsEditCategoriesOpen] = useState(false);
  const [hiddenCategories, setHiddenCategories] = useState<string[]>([]);


  const [metaCategories, setMetaCategories] = useState<MetaCategory[]>([
    { id: 1, name: "Personal", color: "#3b82f6" },
    { id: 2, name: "Skill", color: "#8b5cf6" },
    { id: 3, name: "Health", color: "#22c55e" },
    { id: 4, name: "Work", color: "#f59e0b" },
  ]);
  const [goals, setGoals] = useState<Goal[]>([
    {
      id: 1,
      title: "Buy a New Car",
      description: "Drive towards freedom. One step at a time.",
      category: "Personal",
      progress: 65,
      dueDate: "Dec 2026",
      priority: "High",
      color: "#3b82f6",
      milestones: [],
      milestoneGroups: [
        {
          id: 1, title: "Research & Plan", status: "Completed",
          tasks: [
            { id: 1, text: "Research car models & specs", completed: true },
            { id: 2, text: "Compare fuel efficiency & maintenance", completed: true },
            { id: 3, text: "Set maximum budget limit", completed: true }
          ]
        },
        {
          id: 2, title: "Financial Planning", status: "Completed",
          tasks: [
            { id: 4, text: "Check credit score", completed: true },
            { id: 5, text: "Research bank loan interest rates", completed: true },
            { id: 6, text: "Calculate monthly EMI affordability", completed: true }
          ]
        },
        {
          id: 3, title: "Savings Phase 1", status: "In Progress",
          tasks: [
            { id: 7, text: "Save initial down payment ₹5,00,000", completed: true },
            { id: 8, text: "Setup monthly recurring deposit", completed: true }
          ]
        },
        {
          id: 4, title: "Savings Phase 2", status: "In Progress",
          tasks: [
            { id: 9, text: "Accumulate additional ₹3,00,000", completed: false },
            { id: 10, text: "Reduce monthly luxury expenses", completed: true }
          ]
        },
        {
          id: 5, title: "Showroom Visits", status: "Upcoming",
          tasks: [
            { id: 11, text: "Visit Tata Motors showroom", completed: false },
            { id: 12, text: "Visit Mahindra showroom", completed: false },
            { id: 13, text: "Visit Hyundai showroom", completed: false }
          ]
        },
        {
          id: 6, title: "Test Driving", status: "Upcoming",
          tasks: [
            { id: 14, text: "Schedule test drive for Harrier", completed: false },
            { id: 15, text: "Schedule test drive for XUV700", completed: false }
          ]
        },
        {
          id: 7, title: "Final Selection", status: "Upcoming",
          tasks: [
            { id: 16, text: "Choose color and variant", completed: false },
            { id: 17, text: "Negotiate dealer discounts & insurance", completed: false }
          ]
        },
        {
          id: 8, title: "Documentation", status: "Upcoming",
          tasks: [
            { id: 18, text: "Submit KYC for car loan", completed: false },
            { id: 19, text: "Sign purchase agreement", completed: false }
          ]
        },
        {
          id: 9, title: "Payment & Insurance", status: "Upcoming",
          tasks: [
            { id: 20, text: "Make full payment / down payment", completed: false },
            { id: 21, text: "Finalize comprehensive insurance policy", completed: false }
          ]
        },
        {
          id: 10, title: "Delivery Day", status: "Upcoming",
          tasks: [
            { id: 22, text: "Pre-delivery inspection (PDI)", completed: false },
            { id: 23, text: "Take delivery and drive home!", completed: false }
          ]
        }
      ],
      notes: "I want a car that gives me freedom to travel with my family and explore new places.",
      updatedAt: "May 21, 2024"
    },
    {
      id: 2,
      title: "Learn Next.js",
      category: "Skill",
      progress: 40,
      dueDate: "June 2026",
      priority: "Medium",
      color: "#8b5cf6",
      milestones: [
        { text: "Basics of React", completed: true },
        { text: "App Router", completed: false },
        { text: "Server Actions", completed: false },
      ]
    },
    {
      id: 3,
      title: "Run a Marathon",
      category: "Health",
      progress: 20,
      dueDate: "Oct 2026",
      priority: "High",
      color: "#22c55e",
      milestones: [
        { text: "5k run", completed: true },
        { text: "10k run", completed: false },
        { text: "Half marathon", completed: false },
      ]
    },
    {
      id: 4,
      title: "Startup Launch",
      category: "Work",
      progress: 85,
      dueDate: "Aug 2026",
      priority: "High",
      color: "#f59e0b",
      milestones: [
        { text: "MVP Development", completed: true },
        { text: "Market Research", completed: true },
        { text: "Seed Funding", completed: false },
      ]
    },
    {
      id: 5,
      title: "Master Python",
      category: "Skill",
      progress: 55,
      dueDate: "Sept 2026",
      priority: "Medium",
      color: "#8b5cf6",
      milestones: [
        { text: "Data Types & Loops", completed: true },
        { text: "Object Oriented Programming", completed: true },
        { text: "FastAPI Backend", completed: false },
      ]
    },
    {
      id: 6,
      title: "Visit Japan",
      category: "Personal",
      progress: 30,
      dueDate: "March 2027",
      priority: "Medium",
      color: "#3b82f6",
      milestones: [
        { text: "Passport renewal", completed: true },
        { text: "Flight bookings", completed: false },
        { text: "Itinerary planning", completed: false },
      ]
    },
    {
      id: 7,
      title: "Wealth Building",
      category: "Personal",
      progress: 15,
      dueDate: "Ongoing",
      priority: "High",
      color: "#3b82f6",
      milestones: [
        { text: "Emergency fund setup", completed: true },
        { text: "Mutual fund SIPs", completed: false },
        { text: "Stock portfolio diversification", completed: false },
      ]
    },
    {
      id: 8,
      title: "Mobile App V1",
      category: "Work",
      progress: 10,
      dueDate: "Nov 2026",
      priority: "High",
      color: "#f59e0b",
      milestones: [
        { text: "UI Design in Figma", completed: true },
        { text: "React Native Setup", completed: false },
        { text: "Beta Testing", completed: false },
      ]
    },
    {
      id: 9,
      title: "Fitness Peak",
      category: "Health",
      progress: 75,
      dueDate: "July 2026",
      priority: "Medium",
      color: "#22c55e",
      milestones: [
        { text: "Consistent 10k steps", completed: true },
        { text: "Sugar-free diet", completed: true },
        { text: "BFP below 15%", completed: false },
      ]
    },
    {
      id: 10,
      title: "Read 24 Books",
      category: "Personal",
      progress: 45,
      dueDate: "Dec 2026",
      priority: "Low",
      color: "#3b82f6",
      milestones: [
        { text: "Read 6 books", completed: true },
        { text: "Read 12 books", completed: true },
        { text: "Read 18 books", completed: false },
      ]
    }
  ]);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");

  const categories = [
    { name: "All", count: goals.length, color: "var(--accent-blue)" },
    ...metaCategories.map(cat => ({
      name: cat.name,
      count: goals.filter(g => g.category === cat.name).length,
      color: cat.color
    }))
  ];

  const filteredGoals = goals.filter(g => {
    const catMatch = selectedCategory === "All" || g.category === selectedCategory;
    const priMatch = selectedPriority === "All" || g.priority === selectedPriority;
    const visibilityMatch = !hiddenCategories.includes(g.category);
    return catMatch && priMatch && visibilityMatch;
  });

  const handleSaveGoal = (data: any) => {
    const newGoal: Goal = {
      id: goals.length + 1,
      title: data.title,
      category: data.category,
      progress: 0,
      dueDate: data.dueDate || "Not Set",
      priority: data.priority,
      color: data.color,
      milestones: data.milestones.filter((m: any) => m.text.trim() !== "").map((m: any) => ({ text: m.text, completed: false }))
    };
    setGoals([newGoal, ...goals]);
    setIsCreating(false);
  };

  const handleAddCategory = (name: string) => {
    const newCat: MetaCategory = {
      id: Date.now(),
      name,
      color: "#" + Math.floor(Math.random() * 16777215).toString(16)
    };
    setMetaCategories([...metaCategories, newCat]);
  };

  const handleDeleteCategory = (id: number) => {
    setMetaCategories(metaCategories.filter(c => c.id !== id));
  };

  const handleToggleVisibility = (name: string) => {
    setHiddenCategories(prev =>
      prev.includes(name)
        ? prev.filter(c => c !== name)
        : [...prev, name]
    );
  };

  const styles: { [key: string]: CSSProperties } = {
    page: {
      padding: "32px",
      height: "100%",
      background: "var(--bg-primary)",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      position: "relative",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: "16px",
    },
    title: {
      fontSize: "32px",
      fontWeight: 700,
      background: "linear-gradient(135deg, #fff 0%, #94a3b8 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      margin: 0,
    },
    addBtn: {
      padding: "10px 24px",
      background: "var(--gradient-primary)",
      color: "white",
      border: "none",
      borderRadius: "var(--radius-full)",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
      boxShadow: "var(--shadow-glow)",
    },
    layout: {
      display: "grid",
      gridTemplateColumns: "260px 1fr",
      gap: "32px",
      flex: 1,
      overflow: "hidden",
    },
    mainContent: {
      overflowY: "auto",
      paddingRight: "8px",
      display: "flex",
      flexDirection: "column",
      gap: "16px",
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "20px",
    },
    statCard: {
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-glass)",
      padding: "16px 24px",
      borderRadius: "20px",
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    statValue: {
      fontSize: "24px",
      fontWeight: 700,
      color: "white",
    },
    statLabel: {
      fontSize: "13px",
      color: "var(--text-secondary)",
    },
    goalsList: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
      gap: "24px",
    },
    goalsContainer: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid var(--border-glass)",
      borderRadius: "32px",
      padding: "24px",
      flex: 1,
      overflowY: "auto",
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Goals Center</h1>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "24px" }}>
          <button style={styles.addBtn} onClick={() => setIsCreating(true)}>+ Create New Goal</button>

        </div>
      </header>

      <div style={styles.layout}>
        <GoalsSidebar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedPriority={selectedPriority}
          onSelectPriority={setSelectedPriority}
          onEditCategories={() => setIsEditCategoriesOpen(true)}
          hiddenCategories={hiddenCategories}
          onToggleVisibility={handleToggleVisibility}
        />

        <div style={{ ...styles.mainContent, overflowY: "hidden" }}>
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <div style={styles.statValue}>12</div>
              <div style={styles.statLabel}>Active Goals</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>84%</div>
              <div style={styles.statLabel}>Average Progress</div>
            </div>
            <div style={styles.statCard}>
              <div style={{ ...styles.statValue, color: "var(--accent-green)" }}>5</div>
              <div style={styles.statLabel}>Completed Goals</div>
            </div>
          </div>

          <div style={styles.goalsContainer} className="custom-scrollbar">
            <div style={styles.goalsList}>
              {filteredGoals.map(goal => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  onClick={() => setSelectedGoal(goal)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {isCreating && (
        <CreateGoalPage
          onClose={() => setIsCreating(false)}
          onSave={handleSaveGoal}
          metaCategories={metaCategories}
          onEditCategories={() => setIsEditCategoriesOpen(true)}
        />
      )}

      <GoalCategoryModal
        isOpen={isEditCategoriesOpen}
        onClose={() => setIsEditCategoriesOpen(false)}
        categories={metaCategories}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      {selectedGoal && (
        <GoalDetailPage
          goal={selectedGoal}
          onBack={() => setSelectedGoal(null)}
          onEdit={() => {
            setSelectedGoal(null);
            // In a real app, this would open edit mode
          }}
        />
      )}
    </div>
  );
}

