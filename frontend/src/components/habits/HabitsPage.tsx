"use client";

import { useState, CSSProperties } from "react";
import HabitCard from "./HabitCard";
import HabitStats from "./HabitStats";
import HabitSidebar from "./HabitSidebar";
import HabitCalendarStrip from "./HabitCalendarStrip";
import HabitDetailPage from "./HabitDetailPage";
import CreateHabitModal from "./CreateHabitModal";
import HabitCategoryModal from "./HabitCategoryModal";

interface Habit {
  id: number;
  name: string;
  category: string;
  color: string;
  progress: boolean[]; // 7 days
  streak: number;
}

export default function HabitsPage() {
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [habitToEdit, setHabitToEdit] = useState<Habit | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [hiddenCategories, setHiddenCategories] = useState<string[]>([]);
  const [habits, setHabits] = useState<Habit[]>([
    { id: 1, name: "Morning Meditation", category: "Mindfulness", color: "#8b5cf6", progress: [true, true, true, false, false, false, false], streak: 12 },
    { id: 2, name: "Read 20 Pages", category: "Growth", color: "#3b82f6", progress: [true, true, false, true, false, false, false], streak: 5 },
    { id: 3, name: "Workout", category: "Health", color: "#22c55e", progress: [true, false, true, false, true, false, false], streak: 3 },
    { id: 4, name: "Drink 3L Water", category: "Health", color: "#06b6d4", progress: [true, true, true, true, true, false, false], streak: 21 },
  ]);

  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    { name: "All", count: habits.length, color: "var(--accent-blue)" },
    { name: "Health", count: habits.filter(h => h.category === "Health").length, color: "#06b6d4" },
    { name: "Growth", count: habits.filter(h => h.category === "Growth").length, color: "#3b82f6" },
    { name: "Mindfulness", count: habits.filter(h => h.category === "Mindfulness").length, color: "#8b5cf6" },
  ];

  const onToggleVisibility = (categoryName: string) => {
    setHiddenCategories(prev =>
      prev.includes(categoryName)
        ? prev.filter(c => c !== categoryName)
        : [...prev, categoryName]
    );
  };

  const filteredHabits = habits.filter(h => {
    const isVisible = !hiddenCategories.includes(h.category);
    const matchesCategory = selectedCategory === "All" || h.category === selectedCategory;
    return isVisible && matchesCategory;
  });

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const styles: { [key: string]: CSSProperties } = {
    page: {
      padding: "32px",
      height: "100%",
      background: "var(--bg-primary)",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "32px",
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
      padding: "12px 28px",
      background: "var(--gradient-primary)",
      color: "white",
      border: "none",
      borderRadius: "99px",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
      boxShadow: "var(--shadow-glow)",
      transition: "transform 0.2s",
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
      gap: "24px",
    },
    habitsContainer: {
      background: "var(--bg-secondary)",
      border: "1px solid var(--border-glass)",
      borderRadius: "32px",
      padding: "32px",
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      boxShadow: "0 4px 24px -1px rgba(0, 0, 0, 0.2)",
    },
    habitsList: {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
    },
  };

  const toggleDay = (habitId: number, dayIndex: number) => {
    setHabits(prev => prev.map(habit => {
      if (habit.id === habitId) {
        const newProgress = [...habit.progress];
        newProgress[dayIndex] = !newProgress[dayIndex];
        return { ...habit, progress: newProgress };
      }
      return habit;
    }));
  };
  const handleCreateOrUpdateHabit = (habitData: any) => {
    if (habitToEdit) {
      setHabits(prev => prev.map(h => h.id === habitData.id ? habitData : h));
    } else {
      setHabits(prev => [habitData, ...prev]);
    }
    setIsCreateModalOpen(false);
    setHabitToEdit(null);
  };

  const onDeleteHabit = (id: number) => {
    if (window.confirm("Are you sure you want to delete this habit?")) {
      setHabits(prev => prev.filter(h => h.id !== id));
    }
  };

  return (
    <div style={styles.page}>
      {selectedHabit && (
        <HabitDetailPage
          habit={selectedHabit}
          onBack={() => setSelectedHabit(null)}
        />
      )}

      <CreateHabitModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setHabitToEdit(null);
        }}
        onCreate={handleCreateOrUpdateHabit}
        categories={categories}
        onEditCategories={() => setIsCategoryModalOpen(true)}
        initialHabit={habitToEdit}
      />

      <HabitCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        onRefresh={() => setIsCategoryModalOpen(false)}
      />

      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Habit Tracker</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
            Consistency is the key to transformation.
          </p>
        </div>
        <button
          style={styles.addBtn}
          onClick={() => setIsCreateModalOpen(true)}
        >
          + New Habit
        </button>
      </header>

      <div style={styles.layout}>
        <HabitSidebar
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          hiddenCategories={hiddenCategories}
          onToggleVisibility={onToggleVisibility}
          onEditCategories={() => setIsCategoryModalOpen(true)}
        />

        <div style={styles.mainContent} className="custom-scrollbar">
          <HabitStats
            filteredHabitsCount={filteredHabits.length}
            selectedCategory={selectedCategory}
          />

          <div style={styles.habitsContainer}>
            <HabitCalendarStrip />

            <div style={styles.habitsList}>
              {filteredHabits.map(habit => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  days={days}
                  toggleDay={toggleDay}
                  onView={setSelectedHabit}
                  onEdit={(h) => {
                    setHabitToEdit(h);
                    setIsCreateModalOpen(true);
                  }}
                  onDelete={onDeleteHabit}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

