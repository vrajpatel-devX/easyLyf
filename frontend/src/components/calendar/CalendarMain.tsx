"use client";

import React, { useState } from "react";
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
  categories?: any[];
  hiddenCategoryIds?: number[];
  onToggleVisibility?: (categoryId: number | 'all') => void;
}

export default function CalendarMain({
  currentDate,
  events,
  view,
  setView,
  handlePrevMonth,
  handleNextMonth,
  handleDayClick,
  setShowModal,
  categories = [],
  hiddenCategoryIds = [],
  onToggleVisibility
}: CalendarMainProps) {
  const [showMobileCategories, setShowMobileCategories] = useState(false);

  const year = currentDate.getFullYear();
  const monthName = currentDate.toLocaleString("default", { month: "long" });

  return (
    <main className="calendar-main" style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#050505', color: '#f1f5f9', overflowY: 'hidden', padding: '30px 40px' }}>

      {/* 🟢 TOP HEADER */}
      <header className="calendar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: 'none', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fff' }}>My Schedule</h1>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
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
        </div>
      </header>

      {/* 🔵 NAVIGATION BAR */}
      <div className="calendar-nav-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '25px' }}>
        {/* Row wrapper: month/arrows on left, categories on right */}
        <div className="calendar-nav-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <h2 style={{ fontSize: '25px', fontWeight: 'bold', color: '#fff' }}>
              {monthName} {year}
            </h2>
            <div style={{ display: 'flex', gap: '15px' }}>
              <button onClick={handlePrevMonth} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '30px', cursor: 'pointer', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color = '#fff'} onMouseOut={e => e.currentTarget.style.color = '#fff'}>‹</button>
              <button onClick={handleNextMonth} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '30px', cursor: 'pointer', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color = '#fff'} onMouseOut={e => e.currentTarget.style.color = '#fff'}>›</button>
            </div>
          </div>

          {/* 🏷️ Categories Button — right side */}
          <div style={{ position: 'relative' }}>
            <button
              className="mobile-categories-toggle-btn"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#fff',
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'none', // Managed in calendar-mobile.css
                alignItems: 'center',
                gap: '6px'
              }}
              onClick={() => setShowMobileCategories(!showMobileCategories)}
            >
              <span>🏷️</span> Categories
            </button>

            {/* Categories Dropdown Popover */}
            {showMobileCategories && (
              <div
                className="mobile-categories-dropdown"
                style={{
                  position: 'absolute',
                  top: '38px',
                  right: '0',
                  width: '240px',
                  backgroundColor: 'rgba(15, 15, 20, 0.98)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '12px',
                  padding: '12px',
                  zIndex: 1000,
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px', paddingBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  Filter Categories
                </div>

                {/* All Option */}
                {(() => {
                  const areAllVisible = categories.length > 0 && hiddenCategoryIds.length === 0;
                  return (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.04)',
                        cursor: 'pointer',
                        opacity: areAllVisible ? 1 : 0.4
                      }}
                      onClick={() => onToggleVisibility?.('all')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)' }} />
                        <span style={{ fontSize: '13px', color: '#fff', fontWeight: '600' }}>All</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', color: '#71717a', fontWeight: 'bold' }}>
                          {categories.reduce((acc, cat) => acc + cat.count, 0)}
                        </span>
                        {!areAllVisible ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Categorised Options */}
                {categories.map((item) => {
                  const isHidden = hiddenCategoryIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        opacity: isHidden ? 0.4 : 1,
                        backgroundColor: 'transparent'
                      }}
                      onClick={() => onToggleVisibility?.(item.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.color }} />
                        <span style={{ fontSize: '13px', color: isHidden ? '#71717a' : '#fff' }}>{item.name}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', color: '#71717a' }}>{item.count}</span>
                        {isHidden ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="calendar-tabs" style={{ display: 'flex', gap: '4px', backgroundColor: '#111111', padding: '4px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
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
