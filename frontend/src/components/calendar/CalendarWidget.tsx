"use client";

interface CalendarEvent {
  id: number;
  title: string;
  start_time: string;
  end_time: string;
  location?: string;
}

interface CalendarWidgetProps {
  events: CalendarEvent[];
}

export default function CalendarWidget({ events }: CalendarWidgetProps) {
  if (!events || events.length === 0) return null;

  return (
    <div className="task-widget">
      <div className="task-widget-header">
        <h3>📅 Calendar Events</h3>
        <span className="task-widget-count">{events.length}</span>
      </div>
      {events.map((event) => (
        <div key={event.id} className="task-widget-item">
          <div className="task-icon">📅</div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <span className="task-widget-title">
              {event.title}
            </span>
            {event.location && (
              <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>
                📍 {event.location}
              </span>
            )}
          </div>
          <span className="task-priority high" style={{ fontSize: '0.65rem' }}>
            {new Date(event.start_time).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      ))}
    </div>
  );
}
