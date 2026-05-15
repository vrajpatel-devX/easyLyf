"use client";

import { useState } from "react";
import { CalendarEvent, Category } from "./CalendarPage";

interface CalendarModalsProps {
  API_BASE: string;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  showDayEventsModal: boolean;
  setShowDayEventsModal: (show: boolean) => void;
  selectedDayEvents: CalendarEvent[];
  setSelectedDayEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
  selectedDateLabel: string;
  categories: Category[];
  fetchEvents: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  refreshCategoriesFn: (() => void) | null;
  newEvent: any;
  setNewEvent: (event: any) => void;
  handleDeleteEvent: (id: number) => Promise<void>;
}

export default function CalendarModals({
  API_BASE,
  showModal,
  setShowModal,
  showDayEventsModal,
  setShowDayEventsModal,
  selectedDayEvents,
  selectedDateLabel,
  categories,
  fetchEvents,
  fetchCategories,
  refreshCategoriesFn,
  newEvent,
  setNewEvent,
  handleDeleteEvent
}: CalendarModalsProps) {
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", color: "#93c5fd" });

  const handleCreateEvent = async () => {
    if (!newEvent.title) return;
    
    let categoryId = newEvent.category_id;

    // If no category is selected, use or create "Casual" (Blue)
    if (!categoryId && !isCreatingCategory) {
      const casualCat = categories.find(c => c.name.toLowerCase() === "casual");
      if (casualCat) {
        categoryId = casualCat.id;
      } else {
        try {
          const catRes = await fetch(`${API_BASE}/api/categories/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: "Casual", color: "#3b82f6", module: "calendar" })
          });
          if (catRes.ok) {
            const createdCat = await catRes.json();
            categoryId = createdCat.id;
            if (refreshCategoriesFn) refreshCategoriesFn();
            fetchCategories();
          }
        } catch (err) {
          console.error("Failed to create default Casual category:", err);
        }
      }
    }

    if (isCreatingCategory && newCategory.name) {
      try {
        const catRes = await fetch(`${API_BASE}/api/categories/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...newCategory, module: "calendar" })
        });
        if (catRes.ok) {
          const createdCat = await catRes.json();
          categoryId = createdCat.id;
          if (refreshCategoriesFn) refreshCategoriesFn();
          fetchCategories();
        }
      } catch (err) {
        console.error("Failed to create category:", err);
      }
    }

    try {
      await fetch(`${API_BASE}/api/calendar/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newEvent, category_id: categoryId })
      });
      setShowModal(false);
      setIsCreatingCategory(false);
      setNewCategory({ name: "", color: "#93c5fd" });
      setTimeout(() => {
        fetchEvents();
        fetchCategories();
      }, 500);
    } catch (err) {
      console.error("Failed to create event:", err);
    }
  };

  const modalStyle = {
    backgroundColor: '#18181b',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
  };

  const inputStyle = {
    backgroundColor: '#09090b',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '6px',
    padding: '12px 16px',
    color: '#ffffff',
    fontSize: '14px',
    width: '100%',
    outline: 'none',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '11px',
    fontWeight: 'bold',
    color: '#71717a',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.1em',
    marginBottom: '10px',
  };

  const buttonStyle = {
    padding: '12px 24px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 'bold',
    transition: 'all 0.2s',
    cursor: 'pointer',
  };

  return (
    <>
      {/* 1. Event List Modal */}
      {showDayEventsModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[1000] p-4" onClick={() => setShowDayEventsModal(false)}>
          <div style={modalStyle} className="w-full max-w-lg flex flex-col animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center bg-[#1c1c1f]" style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">{selectedDateLabel}</h3>
                <p className="text-zinc-500 text-[10px] uppercase tracking-widest mt-1">Agenda</p>
              </div>
              <button onClick={() => setShowDayEventsModal(false)} className="text-zinc-500 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            
            <div className="overflow-y-auto max-h-[400px] custom-scrollbar" style={{ padding: '24px 32px' }}>
              {selectedDayEvents.length === 0 ? (
                <div className="py-12 text-center text-zinc-600 italic text-sm">No events planned.</div>
              ) : (
                <div className="space-y-3">
                  {[...selectedDayEvents].sort((a, b) => {
                    const priorityMap: any = { 'High': 3, 'Medium': 2, 'Low': 1 };
                    return (priorityMap[b.priority] || 0) - (priorityMap[a.priority] || 0);
                  }).map(event => (
                    <div key={event.id} className="bg-white/[0.02] flex items-center justify-between group rounded-md border border-white/[0.05] hover:border-white/[0.1] transition-all" style={{ padding: '16px' }}>
                      <div className="flex items-center gap-4">
                        <div className="w-1 h-8 rounded-full" style={{ backgroundColor: event.category?.color || '#3b82f6' }} />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-white text-sm font-semibold">{event.title}</h4>
                            {event.priority === 'High' && <span className="text-[9px] bg-red-500/20 text-red-500 px-1.5 py-0.5 rounded border border-red-500/30 font-bold uppercase">HIGH</span>}
                            {event.priority === 'Medium' && <span className="text-[9px] bg-orange-500/20 text-orange-500 px-1.5 py-0.5 rounded border border-orange-500/30 font-bold uppercase">MEDIUM</span>}
                            {event.priority === 'Low' && <span className="text-[9px] bg-emerald-500/20 text-emerald-500 px-1.5 py-0.5 rounded border border-emerald-500/30 font-bold uppercase">LOW</span>}
                          </div>
                          <p className="text-zinc-500 text-[10px] font-bold mt-1 uppercase tracking-wider">
                            {new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <button className="text-zinc-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all" onClick={() => handleDeleteEvent(event.id)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-4 bg-[#1c1c1f]" style={{ padding: '24px 32px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <button 
                style={{ ...buttonStyle, backgroundColor: '#27272a', color: '#f4f4f5', flex: 1 }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = '#3f3f46'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = '#27272a'}
                onClick={() => setShowDayEventsModal(false)}
              >
                Close
              </button>
              <button 
                style={{ ...buttonStyle, backgroundColor: '#2563eb', color: '#ffffff', flex: 1 }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = '#3b82f6'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = '#2563eb'}
                onClick={() => { setShowDayEventsModal(false); setShowModal(true); }}
              >
                + Add Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Create Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[1000] p-4" onClick={() => setShowModal(false)}>
          <div style={modalStyle} className="w-full max-w-lg flex flex-col animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center bg-[#1c1c1f]" style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 className="text-xl font-bold text-white tracking-tight">Schedule Event</h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-500 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            
            <div className="space-y-6" style={{ padding: '32px' }}>
              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Category</label>
                {!isCreatingCategory ? (
                  <div className="flex gap-3">
                    <select 
                      style={inputStyle}
                      value={newEvent.category_id || ""}
                      onChange={(e) => setNewEvent({ ...newEvent, category_id: e.target.value ? parseInt(e.target.value) : undefined })}
                    >
                      <option value="">Select a category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                    <button 
                      style={{ ...buttonStyle, backgroundColor: '#27272a', color: '#ffffff', padding: '0 16px' }}
                      onClick={() => setIsCreatingCategory(true)}
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <div style={{ backgroundColor: '#161618', padding: '20px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <input 
                      style={{ ...inputStyle, marginBottom: '16px' }}
                      placeholder="Category name"
                      value={newCategory.name}
                      onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                      autoFocus
                    />
                    <div className="flex items-center justify-between mb-4">
                      <span style={{ fontSize: '10px', color: '#71717a', fontWeight: 'bold', textTransform: 'uppercase' }}>Color</span>
                      <div className="flex gap-2">
                        {['#93c5fd', '#86efac', '#fda4af', '#d8b4fe', '#fcd34d'].map(c => (
                          <button 
                            key={c}
                            style={{ width: '20px', height: '20px', borderRadius: '4px', backgroundColor: c, border: newCategory.color === c ? '2px solid white' : 'none' }}
                            onClick={() => setNewCategory({ ...newCategory, color: c })}
                          />
                        ))}
                      </div>
                    </div>
                    <button style={{ color: '#3b82f6', fontSize: '10px', fontWeight: 'bold' }} onClick={() => setIsCreatingCategory(false)}>CANCEL</button>
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Title</label>
                <input 
                  style={inputStyle}
                  placeholder="e.g. With team"
                  value={newEvent.title}
                  onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Priority</label>
                <select 
                  style={inputStyle}
                  value={newEvent.priority || "Medium"}
                  onChange={(e) => setNewEvent({ ...newEvent, priority: e.target.value })}
                >
                  <option value="High">HIGH</option>
                  <option value="Medium">MEDIUM</option>
                  <option value="Low">LOW</option>
                </select>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Date & Time</label>
                <input 
                  type="datetime-local"
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  className="[color-scheme:dark]"
                  value={newEvent.start_time}
                  onChange={e => setNewEvent({ ...newEvent, start_time: e.target.value, end_time: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-4 bg-[#1c1c1f]" style={{ padding: '24px 32px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <button 
                style={{ ...buttonStyle, backgroundColor: '#27272a', color: '#f4f4f5', flex: 1 }}
                onClick={() => { setShowModal(false); setIsCreatingCategory(false); }}
              >
                Discard
              </button>
              <button 
                style={{ ...buttonStyle, backgroundColor: '#2563eb', color: '#ffffff', flex: 1 }}
                onClick={handleCreateEvent}
              >
                Save Event
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
