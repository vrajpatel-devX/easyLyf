"use client";

import { useState, useEffect } from "react";
import ChatPage from "@/components/chat/ChatPage";
import TasksPage from "@/components/tasks/TasksPage";
import RemindersPage from "@/components/reminders/RemindersPage";
import CalendarPage from "@/components/calendar/CalendarPage";
import FinancePage from "@/components/finance/FinancePage";
import NotesPage from "@/components/notes/NotesPage";
import HabitsPage from "@/components/habits/HabitsPage";
import GoalsPage from "@/components/goals/GoalsPage";
import ProfilePage from "@/components/profile/ProfilePage";
import Sidebar from "@/components/layout/Sidebar";
import { useReminderNotifications } from "@/hooks/useReminderNotifications";

type PageType = "chat" | "tasks" | "reminders" | "calendar" | "finance" | "notes" | "habits" | "goals" | "profile";

export default function Home() {
  const [activePage, setActivePage] = useState<PageType>("chat");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useReminderNotifications();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/auth";
    } else {
      setIsLoading(false);
    }
  }, []);

  if (isLoading) {
    return <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center text-white">Loading...</div>;
  }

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
        {activePage === "profile" && <ProfilePage />}
      </main>
    </div>
  );
}
