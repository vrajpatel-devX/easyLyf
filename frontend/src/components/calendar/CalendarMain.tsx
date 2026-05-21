"use client";

import React from "react";
import CalendarMonthView from "./CalendarMonthView";
import CalendarWeekView from "./CalendarWeekView";
import CalendarDayView from "./CalendarDayView";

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

interface CalendarMainProps {
  currentDate: Date;
  events: CalendarEvent[];
  view: "Month" | "Week" | "Day";
  setView: (view: "Month" | "Week" | "Day") => void;
  handlePrevMonth: () => void;
  handleNextMonth: () => void;
  handleDayClick: (day: number) => void;
  setShowModal: (show: boolean) => void;
}

export default function CalendarMain({
  currentDate,
  events,
  view,
  setView,
  handlePrevMonth,
  handleNextMonth,
  handleDayClick,
  setShowModal
}: CalendarMainProps) {

  const year = currentDate.getFullYear();
  const monthName = currentDate.toLocaleString("default", { month: "long" });

  return (
    <main style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#050505', color: '#f1f5f9', overflowY: 'hidden', padding: '30px 40px' }}>

      {/* 🟢 TOP HEADER */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>My Schedule</h1>
        </div>
        <button
          style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            color: '#fff',
            padding: '10px 24px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
          }}
          onMouseOver={e => e.currentTarget.style.transform = 'translateY(-1px)'}
          onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
          onClick={() => setShowModal(true)}
        >
          <span style={{ fontSize: '18px' }}>+</span> Schedule
        </button>
      </header>

      {/* 🔵 NAVIGATION BAR */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '25px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', gap: '15px' }}>
            <button onClick={handlePrevMonth} style={{ background: 'none', border: 'none', color: '#71717a', fontSize: '24px', cursor: 'pointer', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color = '#fff'} onMouseOut={e => e.currentTarget.style.color = '#71717a'}>‹</button>
            <button onClick={handleNextMonth} style={{ background: 'none', border: 'none', color: '#71717a', fontSize: '24px', cursor: 'pointer', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color = '#fff'} onMouseOut={e => e.currentTarget.style.color = '#71717a'}>›</button>
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fff' }}>
            {monthName} {year}
          </h2>
        </div>

        <div style={{ display: 'flex', gap: '4px', backgroundColor: '#111111', padding: '4px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
          {["Month", "Week", "Day"].map(v => (
            <button
              key={v}
              style={{
                padding: '6px 20px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s',
                border: view === v ? '1px solid rgba(59, 130, 246, 0.2)' : '1px solid transparent',
                background: view === v ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                color: view === v ? '#3b82f6' : '#71717a'
              }}
              onClick={() => setView(v as any)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* 🔴 VIEW RENDERER */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {view === "Month" && (
          <CalendarMonthView
            currentDate={currentDate}
            events={events}
            handleDayClick={handleDayClick}
          />
        )}
        {view === "Week" && (
          <CalendarWeekView
            currentDate={currentDate}
            events={events}
            handleDayClick={handleDayClick}
          />
        )}
        {view === "Day" && (
          <CalendarDayView
            currentDate={currentDate}
            events={events}
          />
        )}
      </div>
    </main>
  );
}
