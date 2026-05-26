"use client";

interface TaskSidebarProps {
  filter: string;
  setFilter: (filter: any) => void;
  totalTasks: number;
  pendingCount: number;
  completedCount: number;
}

export default function TaskSidebar({ filter, setFilter, totalTasks, pendingCount, completedCount }: TaskSidebarProps) {
  const progressPercent = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;

  return (
    <aside className="tasks-sidebar">
      <div className="sidebar-section">
        <h3 className="sidebar-title">Navigation</h3>
        <button 
          className={`sidebar-nav-item ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          <span>All Tasks</span>
          <span className="sidebar-nav-badge">{totalTasks}</span>
        </button>
        <button 
          className={`sidebar-nav-item ${filter === "pending" ? "active" : ""}`}
          onClick={() => setFilter("pending")}
        >
          <span>Pending</span>
          <span className="sidebar-nav-badge">{pendingCount}</span>
        </button>
        <button 
          className={`sidebar-nav-item ${filter === "completed" ? "active" : ""}`}
          onClick={() => setFilter("completed")}
        >
          <span>Completed</span>
          <span className="sidebar-nav-badge">{completedCount}</span>
        </button>
      </div>

      <div className="sidebar-section">
        <h3 className="sidebar-title">Progress</h3>
        <div className="sidebar-progress-bar">
          <div 
            className="sidebar-progress-fill" 
            style={{ width: `${progressPercent}%` }} 
          />
        </div>
        <p className="sidebar-progress-text">
          {Math.round(progressPercent)}% completed
        </p>
      </div>
    </aside>
  );
}
