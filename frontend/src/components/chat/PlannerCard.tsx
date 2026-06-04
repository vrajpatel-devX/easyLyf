"use client";

import "./planner.css";

interface ScheduleItem {
  time: string;
  end_time?: string;
  title: string;
  type: "event" | "task" | "habit" | "goal" | "break" | "reminder";
  priority?: string;
  source_id?: number | null;
}

interface PlannerData {
  greeting: string;
  summary: string;
  schedule: ScheduleItem[];
  warnings: string[];
  insights: string[];
  finance_note: string | null;
}

interface PlannerCardProps {
  data: PlannerData;
  onAccept?: () => void;
  onModify?: () => void;
}

// Type Icons
const TYPE_ICONS: Record<string, string> = {
  event: "📅",
  task: "💻",
  habit: "🔄",
  goal: "🎯",
  break: "☕",
  reminder: "🔔",
};

export default function PlannerCard({ data, onAccept, onModify }: PlannerCardProps) {
  const { greeting, summary, schedule, warnings, insights, finance_note } = data;

  return (
    <div className="planner-card">
      {/* Header */}
      <div className="planner-header">
        <div className="planner-header-top">
          <div className="planner-badge">
            <span className="planner-badge-dot" />
            AI Day Planner
          </div>
        </div>
        <div className="planner-greeting">{greeting}</div>
        <div className="planner-summary">{summary}</div>
      </div>

      {/* Schedule Timeline */}
      {schedule && schedule.length > 0 && (
        <div className="planner-schedule">
          <div className="planner-schedule-title">Your Schedule</div>
          <div className="planner-timeline">
            {schedule.map((item, idx) => (
              <div
                key={idx}
                className="planner-timeline-item"
                style={{ animationDelay: `${0.3 + idx * 0.07}s` }}
              >
                <div className="planner-time">{item.time}</div>
                <div className={`planner-timeline-dot type-${item.type}`} />
                <div className="planner-item-content">
                  <span className="planner-item-title">
                    {TYPE_ICONS[item.type] || "•"} {item.title}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {item.priority && item.priority !== "none" && (
                      <span className={`planner-priority-dot ${item.priority}`} />
                    )}
                    <span className={`planner-item-type-badge type-${item.type}`}>
                      {item.type}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warnings */}
      {warnings && warnings.length > 0 && (
        <div className="planner-warnings">
          {warnings.map((w, i) => (
            <div key={i} className="planner-warning-card">
              <span className="planner-warning-icon">⚠️</span>
              <span className="planner-warning-text">{w}</span>
            </div>
          ))}
        </div>
      )}

      {/* Finance Note */}
      {finance_note && (
        <div className="planner-finance">
          <div className="planner-finance-bar">
            <span className="planner-finance-icon">💰</span>
            <span className="planner-finance-text">{finance_note}</span>
          </div>
        </div>
      )}

      {/* Insights */}
      {insights && insights.length > 0 && (
        <div className="planner-insights">
          {insights.map((insight, i) => (
            <div key={i} className="planner-insight-pill">
              <span className="insight-icon">💡</span>
              {insight}
            </div>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      <div className="planner-actions">
        <button className="planner-btn planner-btn-accept" onClick={onAccept}>
          ✓ Accept Plan
        </button>
        <button className="planner-btn planner-btn-modify" onClick={onModify}>
          ✎ Modify
        </button>
      </div>
    </div>
  );
}

/* ── Loading component ── */
export function PlannerLoading() {
  return (
    <div className="planner-loading">
      <div className="planner-loading-spinner" />
      <div className="planner-loading-text">Planning your day...</div>
    </div>
  );
}
