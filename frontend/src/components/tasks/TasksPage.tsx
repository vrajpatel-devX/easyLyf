"use client";

import { apiFetch } from "@/lib/api";
import { useState, useEffect, useCallback } from "react";
import TaskCard from "./TaskCard";
import TaskSidebar from "./TaskSidebar";
import TaskModal from "./TaskModal";
import "./tasks-mobile.css";
import "./tasks.css";

const API_BASE = "http://127.0.0.1:8000";

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  created_at: string;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [showModal, setShowModal] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await apiFetch(`${API_BASE}/api/tasks/`);
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = async (taskData: any) => {
    try {
      const res = await apiFetch(`${API_BASE}/api/tasks/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData),
      });
      if (res.ok) {
        setShowModal(false);
        fetchTasks();
      }
    } catch (err) {
      console.error("Failed to create task:", err);
    }
  };

  const toggleTaskStatus = async (task: Task) => {
    const newStatus = task.status === "pending" ? "completed" : "pending";
    try {
      await apiFetch(`${API_BASE}/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchTasks();
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  };

  const deleteTask = async (id: number) => {
    try {
      await apiFetch(`${API_BASE}/api/tasks/${id}`, { method: "DELETE" });
      fetchTasks();
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  };

  const clearAllTasks = async () => {
    if (!window.confirm("Are you sure you want to delete all tasks? This action cannot be undone.")) {
      return;
    }
    try {
      await apiFetch(`${API_BASE}/api/tasks/`, { method: "DELETE" });
      fetchTasks();
    } catch (err) {
      console.error("Failed to clear tasks:", err);
    }
  };

  const pendingCount = tasks.filter(t => t.status === "pending").length;
  const completedCount = tasks.filter(t => t.status === "completed").length;
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const filteredTasks = tasks.filter(task => filter === "all" || task.status === filter);

  return (
    <div className="tasks-page">
      {/* Desktop sidebar - hidden on mobile */}
      <TaskSidebar
        filter={filter}
        setFilter={setFilter}
        totalTasks={tasks.length}
        pendingCount={pendingCount}
        completedCount={completedCount}
      />

      <main className="tasks-main">
        {/* Header */}
        <header className="tasks-header">
          <div className="tasks-title-wrapper">
            <h1 className="tasks-title">My Tasks</h1>
            <p className="tasks-subtitle">Stay organized and boost your productivity.</p>
          </div>
          {/* Desktop-only header actions */}
          <div className="tasks-header-actions desktop-only">
            {tasks.length > 0 && (
              <button className="tasks-clear-btn" onClick={clearAllTasks}>
                <span>🗑️</span> Clear All
              </button>
            )}
            <button className="tasks-add-btn" onClick={() => setShowModal(true)}>
              <span>+</span> New Task
            </button>
          </div>
        </header>

        {/* ===== MOBILE INLINE NAVIGATION ===== */}
        <div className="tasks-mobile-nav">
          {/* Progress Card */}
          <div className="tasks-mobile-progress-card">
            <div className="tasks-mobile-progress-header">
              <span className="tasks-mobile-progress-label">TASK PROGRESS</span>
              <span className="tasks-mobile-progress-percent">{progressPercent}% Completed</span>
            </div>
            <div className="tasks-mobile-progress-bar">
              <div
                className="tasks-mobile-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="tasks-mobile-filter-tabs">
            <button
              className={`tasks-mobile-filter-tab ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              All Tasks <span className="tasks-mobile-filter-count">{tasks.length}</span>
            </button>
            <button
              className={`tasks-mobile-filter-tab ${filter === "pending" ? "active" : ""}`}
              onClick={() => setFilter("pending")}
            >
              Pending <span className="tasks-mobile-filter-count">{pendingCount}</span>
            </button>
            <button
              className={`tasks-mobile-filter-tab ${filter === "completed" ? "active" : ""}`}
              onClick={() => setFilter("completed")}
            >
              Completed
            </button>
          </div>

          {/* Mobile Action Buttons */}
          <div className="tasks-mobile-actions">
            <button className="tasks-mobile-add-btn" onClick={() => setShowModal(true)}>
              <span>+</span> New Task
            </button>
            {tasks.length > 0 && (
              <button className="tasks-mobile-clear-btn" onClick={clearAllTasks}>
                🗑️
              </button>
            )}
          </div>
        </div>
        {/* ===== END MOBILE NAV ===== */}

        {/* Task List */}
        {filteredTasks.length === 0 ? (
          <div className="tasks-empty">
            <div className="tasks-empty-icon">📝</div>
            <h3>No tasks found</h3>
            <p>
              {filter === "all"
                ? "Create your first task to get started!"
                : `You don't have any ${filter} tasks.`}
            </p>
          </div>
        ) : (
          <div className="tasks-list">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleTaskStatus}
                onDelete={deleteTask}
              />
            ))}
          </div>
        )}
      </main>

      <TaskModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreate={handleCreateTask}
      />
    </div>
  );
}
