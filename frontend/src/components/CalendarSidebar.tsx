"use client";

import React from "react";

interface Category {
  label: string;
  color: string;
  count: number;
}

const CATEGORIES: Category[] = [
  { label: "Meetings", color: "#3b82f6", count: 4 },
  { label: "Interviews", color: "#10b981", count: 2 },
  { label: "Followups", color: "#f43f5e", count: 1 },
  { label: "Internal", color: "#8b5cf6", count: 3 },
];

export default function CalendarSidebar() {
  return (
    <aside
      className="w-[300px] bg-[#0b0f19]/90 backdrop-blur-3xl border-r border-white/10 flex flex-col gap-12 overflow-y-auto"
    >

      {/* 🔍 Search */}
      <div className="mt-4">
        <div className="text-[13px] font-semibold text-white uppercase tracking-widest mb-4 pl-1"
        style={{ marginTop: '20px', marginLeft: '25px', marginRight: '35px', marginBottom: '20px' }}>
          Search
        </div>

        <div className="relative" style={{ marginTop: '5px', marginLeft: '20px', marginRight: '35px', marginBottom: '5px' }}>
          <input
            className="w-full bg-white/[0.04] border border-white/10 rounded-md px-4 py-3 text-sm text-white placeholder:text-white outline-none focus:border-blue-500/50 focus:bg-white/[0.06] transition"
            style={{ paddingTop: '10px', paddingLeft: '10px', paddingRight: '10px', paddingBottom: '10px' }}
            placeholder="Search events..."
          />
          <span className="absolute right-3 top-2.5 text-[10px] text-white/30 bg-white/5 px-2 py-0.5 rounded-md border border-white/10">
            ⌘K
          </span>
        </div>
      </div>

      {/* 🏷️ Categories */}
      <div>
        <div className="flex justify-between items-center mb-4"
          style={{ marginLeft: '20px', marginRight: '35px', marginBottom: '25px' }}>
          <span className="text-[11px] font-semibold text-white/40 uppercase tracking-widest">
            Labels
          </span>

          <button className="w-7 h-7 flex items-center justify-center rounded-sm bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition">
            +
          </button>
        </div>

        <div className="flex flex-col gap-2"
          style={{ marginLeft: '20px', marginRight: '35px', marginBottom: '5px' }}>
          {CATEGORIES.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between px-3 py-2.5 pr-30 rounded-xl hover:bg-white/[0.05] transition cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: item.color }}
                />
                <span className="text-sm text-white/70 group-hover:text-white transition">
                  {item.label}
                </span>
              </div>

              <span className="text-xs text-white/30 group-hover:text-white/70 transition" style={{ marginRight: '10px' }}>
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>

    </aside>
  );
}