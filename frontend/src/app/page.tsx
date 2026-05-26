"use client";

import { useState } from "react";
import ChatPage from "@/components/chat/ChatPage";
import TasksPage from "@/components/tasks/TasksPage";
import RemindersPage from "@/components/reminders/RemindersPage";
import CalendarPage from "@/components/calendar/CalendarPage";
import FinancePage from "@/components/finance/FinancePage";
import NotesPage from "@/components/notes/NotesPage";
import HabitsPage from "@/components/habits/HabitsPage";
import GoalsPage from "@/components/goals/GoalsPage";
import Sidebar from "@/components/layout/Sidebar";

export default function Home() {
  const [activePage, setActivePage] = useState<"chat" | "tasks" | "reminders" | "calendar" | "finance" | "notes" | "habits" | "goals">("chat");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar 
        activePage={activePage} 
        onNavigate={(page) => {
          setActivePage(page);
          setIsSidebarOpen(false);
        }} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <main className="main-content">
        <div style={{ position: 'absolute', top: '10px', left: '16px', zIndex: 100 }} className="md:hidden">
          <button className="mobile-nav-toggle" onClick={() => setIsSidebarOpen(true)}>
            ☰
          </button>
        </div>
        {activePage === "chat" && <ChatPage />}
        {activePage === "tasks" && <TasksPage />}
        {activePage === "reminders" && <RemindersPage />}
        {activePage === "calendar" && <CalendarPage />}
        {activePage === "finance" && <FinancePage />}
        {activePage === "notes" && <NotesPage />}
        {activePage === "habits" && <HabitsPage />}
        {activePage === "goals" && <GoalsPage />}
      </main>
    </div>
  );
}
