"use client";

import React, { useState } from "react";

interface Category {
  id: number;
  name: string;
  color: string;
  count: number;
}

interface CalendarSidebarProps {
  categories: Category[];
  hiddenCategoryIds: number[];
  onToggleVisibility: (categoryId: number | 'all') => void;
}

export default function CalendarSidebar({
  categories,
  hiddenCategoryIds,
  onToggleVisibility
}: CalendarSidebarProps) {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <aside
      className="calendar-sidebar w-[300px] bg-white/[0.02] backdrop-blur-3xl border-r border-white/5 flex flex-col gap-12 overflow-y-auto"
    >
      {/* 🔍 Search */}
      <div style={{ marginTop: '30px', padding: '0 25px' }}>
        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '15px' }}>
          Search
        </div>
        <div style={{ position: 'relative' }}>
          <input
            style={{
              width: '100%',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '12px 15px',
              color: '#fff',
              fontSize: '14px',
              outline: 'none'
            }}
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* 🏷️ Categories */}
      <div style={{ padding: '0 25px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#52525b', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
            Categories
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* 🌐 All (Reactive) */}
          {(() => {
            const areAllVisible = categories.length > 0 && hiddenCategoryIds.length === 0;
            return (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  marginBottom: '4px',
                  opacity: areAllVisible ? 1 : 0.4
                }}
                onClick={() => onToggleVisibility('all')}
                onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)' }} />
                  <span style={{ fontSize: '14px', color: '#fff', fontWeight: 'bold' }}>
                    All
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '11px', color: '#52525b', fontWeight: 'bold' }}>
                    {categories.reduce((acc, cat) => acc + cat.count, 0)}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleVisibility('all');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: areAllVisible ? '#71717a' : '#3f3f46',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    onMouseOver={e => e.currentTarget.style.color = '#fff'}
                    onMouseOut={e => e.currentTarget.style.color = areAllVisible ? '#71717a' : '#3f3f46'}
                  >
                    {!areAllVisible ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    )}
                  </button>
                </div>
              </div>
            );
          })()}

          {categories.map((item) => {
            const isHidden = hiddenCategoryIds.includes(item.id);
            return (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  backgroundColor: 'transparent',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                  opacity: isHidden ? 0.4 : 1
                }}
                onClick={() => onToggleVisibility(item.id)}
                onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color }} />
                  <span style={{ fontSize: '14px', color: isHidden ? '#52525b' : '#d4d4d8', fontWeight: '500' }}>
                    {item.name}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '11px', color: '#52525b', fontWeight: 'bold' }}>{item.count}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleVisibility(item.id);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: isHidden ? '#3f3f46' : '#71717a',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    onMouseOver={e => e.currentTarget.style.color = '#fff'}
                    onMouseOut={e => e.currentTarget.style.color = isHidden ? '#3f3f46' : '#71717a'}
                  >
                    {isHidden ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
          {categories.length === 0 && (
            <div style={{ fontSize: '10px', color: '#3f3f46', textAlign: 'center', fontStyle: 'italic', padding: '20px' }}>No categories yet</div>
          )}
        </div>
      </div>
    </aside>
  );
}