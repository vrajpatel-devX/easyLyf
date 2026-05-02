"use client";

import { useState } from "react";
import ChatPage from "@/components/chat/ChatPage";
import TasksPage from "@/components/tasks/TasksPage";
import RemindersPage from "@/components/reminders/RemindersPage";
import CalendarPage from "@/components/calendar/CalendarPage";
import FinancePage from "@/components/finance/FinancePage";
import Sidebar from "@/components/layout/Sidebar";

export default function Home() {
  const [activePage, setActivePage] = useState<"chat" | "tasks" | "reminders" | "calendar" | "finance">("chat");

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="main-content">
        {activePage === "chat" && <ChatPage />}
        {activePage === "tasks" && <TasksPage />}
        {activePage === "reminders" && <RemindersPage />}
        {activePage === "calendar" && <CalendarPage />}
        {activePage === "finance" && <FinancePage />}
      </main>
    </div>
  );
}
