"use client";

import React from "react";

interface CalendarEvent {
  id: number;
  title: string;
  description: string | null;
  location: string | null;
  start_time: string;
  end_time: string;
  priority?: string;
  category?: {
    id: number;
    name: string;
    color: string;
  };
}


interface CalendarMonthViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  handleDayClick: (day: number) => void;
}

export default function CalendarMonthView({
  currentDate,
  events,
  handleDayClick
}: CalendarMonthViewProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => {
    let day = new Date(y, m, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const daysInPrevMonth = getDaysInMonth(year, month - 1);

  const prevMonthDays = Array.from({ length: firstDay }, (_, i) => daysInPrevMonth - firstDay + i + 1);
  const currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const totalDaysSoFar = firstDay + daysInMonth;
  const nextMonthDays = Array.from({ length: 42 - totalDaysSoFar }, (_, i) => i + 1);

  const getEventsForDay = (day: number, isCurrentMonth: boolean) => {
    if (!isCurrentMonth) return [];
    return events.filter(event => {
      const d = new Date(event.start_time);
      return d.getDate() === day && d.getMonth() === month && d.getFullYear() === year;
    });
  };

  const getEventStyles = (event: CalendarEvent) => {
    const defaultColor = "#334155";
    let baseColor = defaultColor;

    if (event.category?.color) {
      baseColor = event.category.color;
    } else {
      const t = event.title.toLowerCase();
      if (t.includes("meeting") || t.includes("standup")) baseColor = "#2563eb";
      else if (t.includes("interview") || t.includes("session")) baseColor = "#059669";
      else if (t.includes("testing") || t.includes("followup")) baseColor = "#dc2626";
    }

    return {
      backgroundColor: `${baseColor}22`,
      borderLeft: `3px solid ${baseColor}`,
      color: '#f1f5f9',
      paddingLeft: '8px'
    };
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#050505', marginTop: '10px' }}>
      {/* Weekday Header */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#080808' }}>
        {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map(d => (
          <div key={d} style={{ padding: '12px 0', fontSize: '13px', fontWeight: 'bold', color: '#71717a', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
            {d}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridTemplateRows: 'repeat(6, 1fr)', backgroundColor: 'rgba(255,255,255,0.05)', gap: '1px' }}>
        {prevMonthDays.map((d, i) => (
          <div key={`dp-${i}`} className="calendar-day-cell" style={{ backgroundColor: '#050505', padding: '12px', minHeight: '120px', opacity: 0.2 }}>
            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#94a3b8' }}>{d < 10 ? `0${d}` : d}</div>
          </div>
        ))}

        {currentMonthDays.map((d, i) => {
          const dayEvents = getEventsForDay(d, true);
          const isToday = d === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();

          return (
            <div
              key={`dc-${i}`}
              className="calendar-day-cell"
              style={{
                backgroundColor: '#050505',
                padding: '12px',
                minHeight: '120px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
              onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
              onMouseOut={e => e.currentTarget.style.backgroundColor = '#050505'}
              onClick={() => handleDayClick(d)}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  borderRadius: '50%',
                  color: isToday ? '#fff' : '#94a3b8',
                  backgroundColor: isToday ? '#2563eb' : 'transparent',
                  border: `1px solid ${isToday ? '#2563eb' : '#334155'}`,
                  boxShadow: isToday ? '0 0 15px rgba(37,99,235,0.3)' : 'none'
                }}>
                  {d < 10 ? `0${d}` : d}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', overflow: 'hidden' }}>
                {[...dayEvents].sort((a, b) => {
                  const priorityMap: any = { 'High': 3, 'Medium': 2, 'Low': 1 };
                  return (priorityMap[b.priority || 'Low'] || 0) - (priorityMap[a.priority || 'Low'] || 0);
                }).slice(0, 2).map(e => (
                  <div
                    key={e.id}
                    style={{
                      ...getEventStyles(e),
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {e.title}
                  </div>
                ))}
                {dayEvents.length > 2 && (
                  <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#52525b', textAlign: 'center' }}>
                    •••
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {nextMonthDays.map((d, i) => (
          <div key={`dn-${i}`} className="calendar-day-cell" style={{ backgroundColor: '#050505', padding: '12px', minHeight: '120px', opacity: 0.2 }}>
            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#94a3b8' }}>{d < 10 ? `0${d}` : d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
