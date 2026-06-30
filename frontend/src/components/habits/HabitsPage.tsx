"use client";

import { apiFetch } from "@/lib/api";
import "./mobile-view.css";

import { useState, useEffect, CSSProperties } from "react";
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
  completed_dates: string[];
  skip_days: number[];
}

export default function HabitsPage() {
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [habitToEdit, setHabitToEdit] = useState<Habit | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [hiddenCategories, setHiddenCategories] = useState<string[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [dbCategories, setDbCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState("All");

  const transformHabit = (backendHabit: any): Habit => {
    // Generate progress array based on completed_dates
    const today = new Date();
    const currentDayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1; // Mon=0, Sun=6
    const monday = new Date(today);
    monday.setDate(today.getDate() - currentDayIndex);

    const progress = Array(7).fill(false);
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      // Ensure we offset timezone issues
      const dateString = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
      if (backendHabit.completed_dates && backendHabit.completed_dates.includes(dateString)) {
        progress[i] = true;
      }
    }

    return {
      id: backendHabit.id,
      name: backendHabit.name,
      category: backendHabit.description || "General", // Using description field as category 
      color: backendHabit.color,
      progress: progress,
      streak: backendHabit.current_streak || 0,
      completed_dates: backendHabit.completed_dates || [],
      skip_days: backendHabit.skip_days || [],
    };
  };

  const fetchHabits = async () => {
    try {
      const response = await apiFetch("http://127.0.0.1:8000/api/habits/");
      if (response.ok) {
        const data = await response.json();
        setHabits(data.map(transformHabit));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await apiFetch("http://127.0.0.1:8000/api/categories/?module=habits");
      if (res.ok) {
        const data = await res.json();
        setDbCategories(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchHabits();
    fetchCategories();
  }, []);

  const categories = [
    { name: "All", count: habits.length, color: "var(--accent-blue)" },
    ...dbCategories.map(c => ({
      name: c.name,
      count: habits.filter(h => h.category === c.name).length,
      color: c.color
    }))
  ];

  const onToggleVisibility = (categoryName: string) => {
    if (categoryName === "All") {
      if (hiddenCategories.length > 0) {
        setHiddenCategories([]);
      } else {
        setHiddenCategories(dbCategories.map(c => c.name));
      }
      return;
    }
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

  const toggleDay = async (habitId: number, dayIndex: number) => {
    const today = new Date();
    const currentDayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() - (currentDayIndex - dayIndex));
    const dateStr = new Date(targetDate.getTime() - (targetDate.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    // Optimistic UI Update
    setHabits(prev => prev.map(habit => {
      if (habit.id === habitId) {
        const newProgress = [...habit.progress];
        newProgress[dayIndex] = !newProgress[dayIndex];
        return { ...habit, progress: newProgress };
      }
      return habit;
    }));

    try {
      await apiFetch(`http://127.0.0.1:8000/api/habits/${habitId}/toggle-date?date=${dateStr}`, {
        method: "POST"
      });
      fetchHabits(); // Re-fetch to synchronize streak counts correctly
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateOrUpdateHabit = async (habitData: any) => {
    try {
      const payload = {
        name: habitData.name,
        description: habitData.category,
        color: habitData.color,
        skip_days: habitData.skip_days || [],
      };

      const url = habitToEdit ? `http://127.0.0.1:8000/api/habits/${habitData.id}` : "http://127.0.0.1:8000/api/habits/";
      const method = habitToEdit ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        fetchHabits();
        setIsCreateModalOpen(false);
        setHabitToEdit(null);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const onDeleteHabit = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this habit?")) {
      try {
        await apiFetch(`http://127.0.0.1:8000/api/habits/${id}`, { method: "DELETE" });
        setHabits(prev => prev.filter(h => h.id !== id));
      } catch (error) {
        console.error(error);
      }
    }
  };

  const styles: { [key: string]: CSSProperties } = {
    page: {
      padding: "32px",
      height: "100%",
      background: "#000000",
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
      gridTemplateColumns: "300px 1fr",
      gap: "32px",
      flex: 1,
      overflow: "hidden",
    },
    mainContent: {
      overflow: "hidden",
      paddingRight: "8px",
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      flex: 1,
    },
    habitsContainer: {
      background: "rgba(255, 255, 255, 0.02)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "32px",
      padding: "32px",
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      overflowY: "auto",
      flex: 1,
    },
    habitsList: {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
    },
  };

  return (
    <div style={styles.page} className="habits-page">
      {selectedHabit && (
        <HabitDetailPage
          habit={selectedHabit}
          onBack={() => setSelectedHabit(null)}
          onEdit={(h) => {
            setHabitToEdit(h);
            setIsCreateModalOpen(true);
          }}
          onDelete={(id) => {
            onDeleteHabit(id);
            setSelectedHabit(null);
          }}
        />
      )}

      <CreateHabitModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setHabitToEdit(null);
        }}
        onCreate={handleCreateOrUpdateHabit}
        categories={dbCategories}
        onEditCategories={() => setIsCategoryModalOpen(true)}
        initialHabit={habitToEdit}
      />

      <HabitCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={dbCategories}
        onRefresh={fetchCategories}
      />

      <header style={styles.header} className="habits-page-header">
        <div>
          <h1 style={styles.title} className="habits-page-title">Habit Tracker</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }} className="habits-page-subtitle">
            Consistency is the key to transformation.
          </p>
        </div>
        <button
          style={styles.addBtn}
          className="habits-page-add-btn"
          onClick={() => setIsCreateModalOpen(true)}
        >
          + New Habit
        </button>
      </header>

      <div style={{ marginBottom: "32px" }}>
        <HabitStats
          filteredHabitsCount={filteredHabits.length}
          selectedCategory={selectedCategory}
        />
      </div>

      <div style={styles.layout} className="habits-page-layout">
        <HabitSidebar
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          hiddenCategories={hiddenCategories}
          onToggleVisibility={onToggleVisibility}
          onEditCategories={() => setIsCategoryModalOpen(true)}
        />

        <div style={styles.mainContent} className="habits-page-main-content">
          <div style={styles.habitsContainer} className="habits-container custom-scrollbar">
            <HabitCalendarStrip />

            {loading ? (
              <div style={{ color: "var(--text-secondary)", textAlign: "center", padding: "40px" }}>Loading habits...</div>
            ) : filteredHabits.length === 0 ? (
              <div style={{ color: "var(--text-muted)", textAlign: "center", padding: "40px" }}>
                No habits found. Create your first habit!
              </div>
            ) : (
              <div style={styles.habitsList} className="habits-list">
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
