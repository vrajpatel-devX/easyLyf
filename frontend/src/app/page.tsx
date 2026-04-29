"use client";

import { useState } from "react";
import ChatPage from "@/components/ChatPage";
import TasksPage from "@/components/TasksPage";
import Sidebar from "@/components/Sidebar";

export default function Home() {
  const [activePage, setActivePage] = useState<"chat" | "tasks">("chat");

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="main-content">
        {activePage === "chat" && <ChatPage />}
        {activePage === "tasks" && <TasksPage />}
      </main>
    </div>
  );
}
