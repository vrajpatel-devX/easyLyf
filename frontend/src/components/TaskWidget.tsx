"use client";

interface Task {
  id: number;
  title: string;
  description?: string;
  priority: string;
  status: string;
}

interface TaskWidgetProps {
  tasks: Task[];
}

export default function TaskWidget({ tasks }: TaskWidgetProps) {
  if (!tasks || tasks.length === 0) return null;

  return (
    <div className="task-widget">
      <div className="task-widget-header">
        <h3>📋 Tasks</h3>
        <span className="task-widget-count">{tasks.length}</span>
      </div>
      {tasks.map((task) => (
        <div key={task.id} className="task-widget-item">
          <div
            className={`task-checkbox ${
              task.status === "completed" ? "checked" : ""
            }`}
          >
            {task.status === "completed" && "✓"}
          </div>
          <span
            className={`task-widget-title ${
              task.status === "completed" ? "completed" : ""
            }`}
          >
            {task.title}
          </span>
          <span className={`task-priority ${task.priority}`}>
            {task.priority}
          </span>
        </div>
      ))}
    </div>
  );
}
