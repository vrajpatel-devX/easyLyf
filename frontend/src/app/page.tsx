"use client";

import { useState } from "react";
import ChatPage from "@/components/ChatPage";
import TasksPage from "@/components/TasksPage";
import RemindersPage from "@/components/RemindersPage";
import CalendarPage from "@/components/CalendarPage";
import Sidebar from "@/components/Sidebar";

export default function Home() {
  const [activePage, setActivePage] = useState<"chat" | "tasks" | "reminders" | "calendar">("chat");

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="main-content">
        {activePage === "chat" && <ChatPage />}
        {activePage === "tasks" && <TasksPage />}
        {activePage === "reminders" && <RemindersPage />}
        {activePage === "calendar" && <CalendarPage />}
      </main>
    </div>
  );
}
