"use client";

import { useState, useEffect, useCallback } from "react";
import CalendarSidebar from "./CalendarSidebar";
import CalendarMain from "./CalendarMain";

const API_BASE = "http://localhost:8000";

export interface CalendarEvent {
  id: number;
  title: string;
  description: string | null;
  location: string | null;
  start_time: string;
  end_time: string;
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"Month" | "Week" | "Day">("Month");
  const [showModal, setShowModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    location: "",
    start_time: "",
    end_time: "",
  });

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/calendar/events`);
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (err) {
      console.error("Failed to fetch events:", err);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handlePrevMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };

  const handleNextMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + 1);
    setCurrentDate(d);
  };

  const handleDayClick = (day: number) => {
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = clickedDate.toISOString().split("T")[0];
    setNewEvent({ ...newEvent, start_time: `${dateStr}T09:00`, end_time: `${dateStr}T10:00` });
    setShowModal(true);
  };

  return (
    <div className="flex h-full w-full bg-[#050507] text-[#f1f5f9] overflow-hidden font-sans selection:bg-blue-500/30">
      <CalendarSidebar />
      
      <CalendarMain 
        currentDate={currentDate}
        events={events}
        view={view}
        setView={setView}
        handlePrevMonth={handlePrevMonth}
        handleNextMonth={handleNextMonth}
        handleDayClick={handleDayClick}
        setShowModal={setShowModal}
      />

      {/* Premium Modal (Kept in parent for simplicity or could be another component) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center z-[1000] p-6 animate-in fade-in duration-300" onClick={() => setShowModal(false)}>
          <div className="bg-[#0c0c0e] p-10 rounded-[40px] w-full max-w-lg border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.8)] relative overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-purple-600" />
            <h3 className="text-3xl font-black text-white mb-2">New Event</h3>
            <p className="text-[#64748b] mb-8 text-sm">Schedule something amazing for your day.</p>
            
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-white/30 uppercase tracking-[2px]">Event Title</label>
                <input className="bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:border-blue-500 transition-all placeholder:text-white/10" placeholder="e.g. Design Sync with Team" value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-white/30 uppercase tracking-[2px]">Start Date & Time</label>
                <input type="datetime-local" className="bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:border-blue-500 transition-all [color-scheme:dark]" value={newEvent.start_time} onChange={e => setNewEvent({ ...newEvent, start_time: e.target.value })} />
              </div>
              <div className="flex gap-4 mt-6">
                <button className="flex-1 bg-white/5 hover:bg-white/10 text-white py-4 rounded-2xl text-sm font-bold transition-all border border-white/5" onClick={() => setShowModal(false)}>Discard</button>
                <button className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-2xl text-sm font-black uppercase tracking-widest transition-all shadow-xl shadow-blue-600/30 hover:scale-[1.02]" onClick={async () => {
                  if (!newEvent.title) return;
                  await fetch(`${API_BASE}/api/calendar/events`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newEvent)
                  });
                  setShowModal(false);
                  fetchEvents();
                }}>Create Event</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
