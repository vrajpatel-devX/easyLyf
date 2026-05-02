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

interface CalendarDayViewProps {
  currentDate: Date;
  events: CalendarEvent[];
}

export default function CalendarDayView({
  currentDate,
  events
}: CalendarDayViewProps) {
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getEventsForHour = (hour: number) => {
    return events.filter(event => {
      const start = new Date(event.start_time);
      return start.getDate() === currentDate.getDate() && 
             start.getMonth() === currentDate.getMonth() && 
             start.getFullYear() === currentDate.getFullYear() &&
             start.getHours() === hour;
    });
  };

  const getEventStyles = (event: CalendarEvent) => {
    const baseColor = event.category?.color || "#3b82f6";
    return {
      backgroundColor: `${baseColor}22`,
      borderLeft: `5px solid ${baseColor}`,
      color: '#f1f5f9',
    };
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#050505', marginTop: '10px', overflow: 'hidden' }}>
      {/* Day Header */}
      <div style={{ padding: '30px 40px', borderBottom: '1px solid rgba(255,255,255,0.1)', backgroundColor: '#080808' }}>
        <h2 style={{ fontSize: '32px', fontWeight: 'black', color: '#fff' }}>
          {currentDate.toLocaleDateString('default', { weekday: 'long' })}
        </h2>
        <p style={{ color: '#71717a', fontSize: '14px', fontWeight: 'bold', marginTop: '5px', textTransform: 'uppercase', letterSpacing: '2px' }}>
          {currentDate.toLocaleDateString('default', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Day Schedule Scroll Area */}
      <div style={{ flex: 1, overflowY: 'auto' }} className="custom-scrollbar">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {hours.map(hour => {
            const hourEvents = getEventsForHour(hour);
            const timeLabel = hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`;
            
            return (
              <div key={hour} style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.03)', minHeight: '100px' }}>
                <div style={{ 
                  width: '100px', 
                  padding: '20px', 
                  textAlign: 'right', 
                  fontSize: '12px', 
                  color: '#52525b', 
                  fontWeight: 'black', 
                  backgroundColor: '#080808',
                  borderRight: '1px solid rgba(255,255,255,0.05)'
                }}>
                  {timeLabel}
                </div>
                <div style={{ flex: 1, padding: '15px', display: 'flex', flexWrap: 'wrap', gap: '15px' }}>
                  {hourEvents.length === 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', color: 'rgba(255,255,255,0.02)', fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                      Free Slot
                    </div>
                  ) : (
                    hourEvents.map(event => (
                      <div 
                        key={event.id}
                        style={{
                          ...getEventStyles(event),
                          padding: '20px 25px',
                          borderRadius: '12px',
                          minWidth: '280px',
                          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px'
                        }}
                      >
                        <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>{event.title}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 'bold' }}>
                            {new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {event.category && (
                            <span style={{ fontSize: '10px', backgroundColor: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '4px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>
                              {event.category.name}
                            </span>
                          )}
                        </div>
                        {event.description && (
                          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '5px', lineHeight: '1.5' }}>{event.description}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
