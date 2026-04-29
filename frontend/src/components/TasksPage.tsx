"use client";

import { useState, useEffect, useCallback } from "react";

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
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium",
  });

  const fetchTasks = useCallback(async () => {
    try {
      const url =
        filter === "all"
          ? `${API_BASE}/api/tasks/`
          : `${API_BASE}/api/tasks/?status=${filter}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
  }, [filter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/api/tasks/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      });
      if (res.ok) {
        setNewTask({ title: "", description: "", priority: "medium" });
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

  return (
    <>
      {/* Header */}
      <div className="chat-header">
        <div>
          <h1>My Tasks</h1>
          <div className="greeting">
            {tasks.length} task{tasks.length !== 1 ? "s" : ""} total
          </div>
        </div>
        <button className="add-task-btn" onClick={() => setShowModal(true)}>
          ➕ Add Task
        </button>
      </div>

      {/* Task List */}
      <div className="tasks-page">
        {/* Filters */}
        <div className="tasks-filter-bar">
          {(["all", "pending", "completed"] as const).map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Task Cards */}
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>No tasks yet</h3>
            <p>
              Create your first task by clicking the &quot;Add Task&quot; button
              or just tell the AI in the chat!
            </p>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <div key={task.id} className="task-card">
                <button
                  className={`task-checkbox ${
                    task.status === "completed" ? "checked" : ""
                  }`}
                  onClick={() => toggleTaskStatus(task)}
                >
                  {task.status === "completed" && "✓"}
                </button>
                <div className="task-info">
                  <div
                    className={`task-title ${
                      task.status === "completed" ? "completed" : ""
                    }`}
                  >
                    {task.title}
                  </div>
                  {task.description && (
                    <div className="task-desc">{task.description}</div>
                  )}
                </div>
                <div className="task-meta">
                  <span className={`task-priority ${task.priority}`}>
                    {task.priority}
                  </span>
                  <button
                    className="task-delete-btn"
                    onClick={() => deleteTask(task.id)}
                    title="Delete task"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Task Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>✨ New Task</h2>
            <div className="form-group">
              <label>Title</label>
              <input
                className="form-input"
                placeholder="What needs to be done?"
                value={newTask.title}
                onChange={(e) =>
                  setNewTask({ ...newTask, title: e.target.value })
                }
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Description (optional)</label>
              <input
                className="form-input"
                placeholder="Add some details..."
                value={newTask.description}
                onChange={(e) =>
                  setNewTask({ ...newTask, description: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                className="form-select"
                value={newTask.priority}
                onChange={(e) =>
                  setNewTask({ ...newTask, priority: e.target.value })
                }
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
                <option value="urgent">🔥 Urgent</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleCreateTask}>
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
