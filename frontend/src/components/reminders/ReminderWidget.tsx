"use client";

interface Reminder {
  id: number;
  title: string;
  reminder_time: string;
  status: string;
}

interface ReminderWidgetProps {
  reminders: Reminder[];
}

export default function ReminderWidget({ reminders }: ReminderWidgetProps) {
  if (!reminders || reminders.length === 0) return null;

  return (
    <div className="task-widget">
      <div className="task-widget-header">
        <h3>⏰ Reminders</h3>
        <span className="task-widget-count">{reminders.length}</span>
      </div>
      {reminders.map((reminder) => (
        <div key={reminder.id} className="task-widget-item">
          <div className="task-icon">⏰</div>
          <span className="task-widget-title">
            {reminder.title}
          </span>
          <span className="task-priority medium">
            {new Date(reminder.reminder_time).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      ))}
    </div>
  );
}
