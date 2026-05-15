"use client";

import React from "react";

interface CalendarEvent {
  id: number;
  title: string;
  description: string | null;
  location: string | null;
  start_time: string;
  end_time: string;
  category?: {
    id: number;
    name: string;
    color: string;
  };
}

interface CalendarWeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  handleDayClick: (day: number) => void;
}

export default function CalendarWeekView({
  currentDate,
  events,
  handleDayClick
}: CalendarWeekViewProps) {
  // Get start of the week (Monday)
  const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); 
    return new Date(d.setDate(diff));
  };

  const startOfWeek = getStartOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getEventsForDayAndHour = (date: Date, hour: number) => {
    return events.filter(event => {
      const start = new Date(event.start_time);
      return start.getDate() === date.getDate() && 
             start.getMonth() === date.getMonth() && 
             start.getFullYear() === date.getFullYear() &&
             start.getHours() === hour;
    });
  };

  const getEventStyles = (event: CalendarEvent) => {
    const baseColor = event.category?.color || "#3b82f6";
    return {
      backgroundColor: `${baseColor}22`,
      borderLeft: `3px solid ${baseColor}`,
      color: '#f1f5f9',
    };
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#050505', marginTop: '10px', overflow: 'hidden' }}>
      {/* Week Header */}
      <div style={{ display: 'grid', gridTemplateColumns: '60px repeat(7, 1fr)', borderBottom: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#080808' }}>
        <div style={{ borderRight: '1px solid rgba(255,255,255,0.05)' }}></div>
        {weekDays.map((date, i) => {
          const isToday = date.toDateString() === new Date().toDateString();
          return (
            <div key={i} style={{ padding: '15px 0', textAlign: 'center', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#71717a', marginBottom: '4px' }}>
                {date.toLocaleDateString('default', { weekday: 'short' }).toUpperCase()}
              </div>
              <div style={{ 
                fontSize: '18px', 
                fontWeight: 'bold', 
                color: isToday ? '#2563eb' : '#fff',
                display: 'inline-block',
                width: '32px',
                height: '32px',
                lineHeight: '32px',
                borderRadius: '50%',
                backgroundColor: isToday ? 'rgba(37,99,235,0.1)' : 'transparent'
              }}>
                {date.getDate()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Week Grid Scroll Area */}
      <div style={{ flex: 1, overflowY: 'auto', position: 'relative' }} className="custom-scrollbar">
        <div style={{ display: 'grid', gridTemplateColumns: '60px repeat(7, 1fr)', position: 'relative' }}>
          {/* Time Column */}
          <div style={{ borderRight: '1px solid rgba(255,255,255,0.05)', backgroundColor: '#080808' }}>
            {hours.map(hour => (
              <div key={hour} style={{ height: '80px', padding: '10px 0', textAlign: 'center', fontSize: '10px', color: '#52525b', fontWeight: 'bold', borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {weekDays.map((date, dayIdx) => (
            <div key={dayIdx} style={{ position: 'relative', borderRight: '1px solid rgba(255,255,255,0.05)' }} onClick={() => handleDayClick(date.getDate())}>
              {hours.map(hour => {
                const dayEvents = getEventsForDayAndHour(date, hour);
                return (
                  <div key={hour} style={{ height: '80px', borderBottom: '1px solid rgba(255,255,255,0.02)', padding: '2px', position: 'relative' }}>
                    {[...dayEvents].sort((a, b) => {
                      const priorityMap: any = { 'High': 3, 'Medium': 2, 'Low': 1 };
                      return (priorityMap[b.priority] || 0) - (priorityMap[a.priority] || 0);
                    }).map(event => (
                      <div 
                        key={event.id}
                        style={{
                          ...getEventStyles(event),
                          padding: '6px 10px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '600',
                          marginBottom: '2px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                          zIndex: 10
                        }}
                      >
                        {event.title}
                        <div style={{ fontSize: '9px', opacity: 0.6, marginTop: '2px' }}>
                          {new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
