"use client";

import React from "react";

interface CalendarEvent {
  id: number;
  title: string;
  description: string | null;
  location: string | null;
  start_time: string;
  end_time: string;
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
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString("default", { month: "long" });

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

  const getEventStyles = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes("meeting") || t.includes("standup"))
      return "bg-[#2563eb] text-white";
    if (t.includes("interview") || t.includes("session"))
      return "bg-[#059669] text-white";
    if (t.includes("testing") || t.includes("followup"))
      return "bg-[#dc2626] text-white";
    return "bg-[#334155] text-white";
  };

  return (
    <main className="flex-1 flex flex-col bg-[#050505] text-[#f1f5f9] overflow-y-auto" style={{ padding: '30px 40px' }}>

      {/* 🟢 TOP HEADER */}
      <header className="flex justify-between items-center mb-14">
        <h1 className="text-2xl font-bold text-white" style={{ marginBottom: '20px' }}>My Schedule</h1>
        <button
          className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-6 py-2.5 text-sm font-semibold flex items-center gap-2 transition-all shadow-lg"
          style={{ borderRadius: '5px', padding: '6px 26px' }}
          onClick={() => setShowModal(true)}
        >
          <span className="text-lg">+</span> Schedule
        </button>
      </header>

      {/* 🔵 NAVIGATION BAR */}
      <div className="flex items-center justify-between mb-6" style={{ marginLeft: '10px', marginBottom: '20px', marginTop: '10px' }}>
        <div className="flex items-center gap-4">
          <div className="flex gap-2 text-gray-400">
            <button onClick={handlePrevMonth} className="hover:text-white transition-colors text-xl">‹</button>
            <button onClick={handleNextMonth} className="hover:text-white transition-colors text-xl">›</button>
          </div>
          <h2 className="text-lg font-semibold text-white">
            {monthName} {year}
          </h2>
        </div>

        <div className="flex items-center gap-6">
          {/* <div className="flex items-center gap-2 text-gray-400 hover:text-white cursor-pointer transition-colors">
            <span className="text-sm">🔍</span>
            <span className="text-sm font-medium">Search</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400 hover:text-white cursor-pointer transition-colors">
            <span className="text-sm">⚙️</span>
            <span className="text-sm font-medium">Filter</span>
          </div> */}

          <div className="flex gap-4 bg-[#111111] p-1 rounded-sm border border-white/5" style={{ padding: '1px 5px' }}>
            {["Month", "Week", "Day"].map(v => (
              <button
                key={v}
                className={`py-1.5 rounded-sm text-xs font-semibold transition-all ${view === v ? 'bg-[#2563eb] text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
                onClick={() => setView(v as any)}
                style={{ padding: '5px 20px' }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 🔴 CALENDAR GRID */}
      <div className="flex-1 border-white/10 rounded-xs overflow-hidden flex flex-col bg-[#050505]" style={{ marginTop: '10px' }}>

        {/* Weekday Header */}
        <div className="grid grid-cols-7 border-b border-white/10 bg-[#080808]" >
          {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map(d => (
            <div key={d} className="py-3 text-[10px] font-bold text-gray-500 text-center border-r border-white/5 last:border-r-0">
              {d}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="flex-1 grid grid-cols-7 gap-px bg-white/10">
          {prevMonthDays.map((d, i) => (
            <div key={`dp-${i}`} className="bg-[#050505] p-3 min-h-[120px] opacity-20">
              <div className="text-xs font-semibold text-gray-400">{d < 10 ? `0${d}` : d}</div>
            </div>
          ))}

          {currentMonthDays.map((d, i) => {
            const dayEvents = getEventsForDay(d, true);
            const isToday = d === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();

            return (
              <div
                key={`dc-${i}`}
                className="bg-[#050505] p-3 min-h-[120px] hover:bg-white/[0.02] transition-colors cursor-pointer flex flex-col gap-2 group relative"
                onClick={() => handleDayClick(d)}
              >
                {/* Day Number */}
                <div className="flex items-start">
                  <div className={`w-6 h-6 flex items-center justify-center text-[11px] font-bold rounded-full transition-all ${isToday ? 'bg-[#2563eb] text-white' : 'text-gray-400 group-hover:text-white'}`}>
                    {d < 10 ? `0${d}` : d}
                  </div>
                </div>

                {/* Events */}
                <div className="flex flex-col gap-1.5 overflow-hidden">
                  {dayEvents.slice(0, 3).map(e => (
                    <div
                      key={e.id}
                      className={`px-2 py-1.5 rounded-md text-[9px] font-bold truncate transition-all hover:brightness-110 ${getEventStyles(e.title)}`}
                    >
                      {e.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-[9px] font-bold text-gray-500 pl-1">
                      + {dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {nextMonthDays.map((d, i) => (
            <div key={`dn-${i}`} className="bg-[#050505] p-3 min-h-[120px] opacity-20">
              <div className="text-xs font-semibold text-gray-400">{d < 10 ? `0${d}` : d}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
