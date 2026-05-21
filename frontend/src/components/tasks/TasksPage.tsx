"use client";

import { useState, useEffect, useCallback, CSSProperties } from "react";
import TaskCard from "./TaskCard";
import TaskSidebar from "./TaskSidebar";
import TaskModal from "./TaskModal";

const API_BASE = "http://localhost:8000";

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
      const res = await fetch(`${API_BASE}/api/tasks/`);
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
      const res = await fetch(`${API_BASE}/api/tasks/`, {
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
      await fetch(`${API_BASE}/api/tasks/${task.id}`, {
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
      await fetch(`${API_BASE}/api/tasks/${id}`, { method: "DELETE" });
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
      await fetch(`${API_BASE}/api/tasks/`, { method: "DELETE" });
      fetchTasks();
    } catch (err) {
      console.error("Failed to clear tasks:", err);
    }
  };

  const styles: { [key: string]: CSSProperties } = {
    page: {
      display: "flex",
      height: "100vh",
      background: "#000000",
      color: "white",
      overflow: "hidden",
      fontFamily: "system-ui, -apple-system, sans-serif",
    },
    mainContent: {
      flex: 1,
      padding: "40px",
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      gap: "32px",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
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
    addBtn: {
      padding: "12px 24px",
      borderRadius: "99px",
      background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
      color: "white",
      border: "none",
      fontWeight: 700,
      fontSize: "14px",
      cursor: "pointer",
      boxShadow: "0 4px 12px rgba(99, 102, 241, 0.3)",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    clearBtn: {
      padding: "12px 24px",
      borderRadius: "99px",
      background: "rgba(239, 68, 68, 0.1)",
      color: "#ef4444",
      border: "1px solid rgba(239, 68, 68, 0.2)",
      fontWeight: 600,
      fontSize: "14px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      transition: "all 0.2s ease",
    },
    taskList: {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
    }
  };

  const pendingCount = tasks.filter(t => t.status === "pending").length;
  const completedCount = tasks.filter(t => t.status === "completed").length;

  return (
    <div style={styles.page}>
      <TaskSidebar 
        filter={filter} 
        setFilter={setFilter} 
        totalTasks={tasks.length}
        pendingCount={pendingCount}
        completedCount={completedCount}
      />

      <main style={styles.mainContent} className="custom-scrollbar">
        <header style={styles.header}>
          <div style={styles.titleWrapper}>
            <h1 style={styles.title}>My Tasks</h1>
            <p style={styles.subtitle}>Stay organized and boost your productivity.</p>
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            {tasks.length > 0 && (
              <button 
                style={styles.clearBtn} 
                onClick={clearAllTasks}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = "rgba(239, 68, 68, 0.2)";
                  e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.4)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
                  e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.2)";
                }}
              >
                <span>🗑️</span> Clear All
              </button>
            )}
            <button style={styles.addBtn} onClick={() => setShowModal(true)}>
              <span>+</span> New Task
            </button>
          </div>
        </header>

        {(() => {
          const filteredTasks = tasks.filter(task => filter === "all" || task.status === filter);
          if (filteredTasks.length === 0) {
            return (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "400px", color: "#94a3b8", gap: "16px" }}>
                <div style={{ fontSize: "48px" }}>📝</div>
                <h3 style={{ margin: 0, color: "white" }}>No tasks found</h3>
                <p style={{ margin: 0 }}>
                  {filter === "all" 
                    ? "Create your first task to get started!" 
                    : `You don't have any ${filter} tasks.`}
                </p>
              </div>
            );
          }
          return (
            <div style={styles.taskList}>
              {filteredTasks.map((task) => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  onToggle={toggleTaskStatus} 
                  onDelete={deleteTask} 
                />
              ))}
            </div>
          );
        })()}
      </main>

      <TaskModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        onCreate={handleCreateTask} 
      />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
        .hover-scale:hover { transform: translateY(-2px); background: rgba(255, 255, 255, 0.04); }
        .hover-danger:hover { color: #ef4444 !important; }
      `}</style>
    </div>
  );
}
