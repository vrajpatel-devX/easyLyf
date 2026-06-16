"use client";

import { useState, useRef, useEffect } from "react";
import TaskWidget from "../tasks/TaskWidget";
import ReminderWidget from "../reminders/ReminderWidget";
import CalendarWidget from "../calendar/CalendarWidget";
import PlannerCard, { PlannerLoading } from "./PlannerCard";
import ChatSidebar from "./ChatSidebar";
import "./mobile-view.css";
import "./chat.css";

const API_BASE = "http://127.0.0.1:8000";

interface Message {
  id: number | string;
  role: "user" | "assistant";
  content: string;
  toolUsed?: string;
  toolResult?: any;
  plannerData?: any;
  time?: string;
}

const DESKTOP_SUGGESTIONS = [
  "Add a task to buy groceries 🛒",
  "Remind me to call mom at 6 PM ⏰",
  "Show me my upcoming reminders 🔔",
  "I need to prepare a presentation by Friday",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("easyLyf_selectedModel") || "gemini-2.5-flash-lite";
    }
    return "gemini-2.5-flash-lite";
  });

  // Save model when it changes
  useEffect(() => {
    localStorage.setItem("easyLyf_selectedModel", selectedModel);
  }, [selectedModel]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("easyLyf_currentSessionId");
    }
    return null;
  });

  // Save session ID when it changes
  useEffect(() => {
    if (currentSessionId) {
      localStorage.setItem("easyLyf_currentSessionId", currentSessionId);
    } else {
      localStorage.removeItem("easyLyf_currentSessionId");
    }
  }, [currentSessionId]);

  // Search Overlay States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Plus Menu State
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);

  // Planner State
  const [isPlannerLoading, setIsPlannerLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load history when session changes
  useEffect(() => {
    if (currentSessionId) {
      loadSessionHistory(currentSessionId);
    } else {
      setMessages([]);
    }
  }, [currentSessionId]);

  const loadSessionHistory = async (sessionId: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/chat/session/${sessionId}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setMessages(
          data.map((m) => {
            let content = m.message;
            let plannerData = undefined;

            // Attempt to parse as plan JSON if it looks like one
            if (content.trim().startsWith('{') && content.includes('"schedule"')) {
              try {
                const parsed = JSON.parse(content);
                if (parsed.greeting && parsed.schedule) {
                  content = "day_plan";
                  plannerData = parsed;
                }
              } catch (e) { }
            }

            return {
              id: m.id || Math.random().toString(),
              role: m.role,
              content: content,
              plannerData: plannerData,
              time: m.created_at ? new Date(m.created_at).toLocaleTimeString() : undefined
            };
          })
        );
      }
    } catch (e) {
      console.error("Error loading session history", e);
    }
  };

  const sendMessage = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    const now = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      content: messageText,
      time: now,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/chat/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageText,
          model: selectedModel,
          session_id: currentSessionId,
        }),
      });

      if (!response.ok) throw new Error("Failed to get response");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let assistantContent = "";
      let toolUsed: string | undefined;
      let toolResult: any;

      const assistantId = Date.now() + 1;
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          time: now,
        },
      ]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = JSON.parse(line.slice(6));

          if (data.type === "session") {
            // Lock current session ID so subsequent inputs go to the same thread
            if (!currentSessionId) {
              setCurrentSessionId(data.session_id);
            }
          } else if (data.type === "tool") {
            toolUsed = data.tool;
            toolResult = data.result;
          } else if (data.type === "text") {
            assistantContent += data.content;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantId
                  ? {
                    ...msg,
                    content: assistantContent,
                    toolUsed,
                    toolResult,
                  }
                  : msg
              )
            );
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: "assistant",
          content: "⚠️ Could not connect to backend server.",
          time: now,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/api/chat/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data.success) {
        setSearchResults(data.results);
      }
    } catch (e) {
      console.error("Search error", e);
    }
  };

  const clearChat = async () => {
    // Treat as "New Chat" locally
    setCurrentSessionId(null);
    setMessages([]);
  };

  // ── AI Day Planner ──
  const triggerPlanner = async () => {
    setIsPlusMenuOpen(false);
    setIsPlannerLoading(true);

    const now = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    // Add user message
    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      content: "Plan my day",
      time: now,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const response = await fetch(`${API_BASE}/api/planner/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: selectedModel, session_id: currentSessionId }),
      });

      if (!response.ok) throw new Error("Planner API failed");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      const assistantId = Date.now() + 1;

      // Add placeholder assistant message
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          time: now,
        },
      ]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));

            if (data.type === "session") {
              if (!currentSessionId) {
                setCurrentSessionId(data.session_id);
              }
            } else if (data.type === "plan") {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId
                    ? { ...msg, content: "day_plan", plannerData: data.data }
                    : msg
                )
              );
            } else if (data.type === "error") {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId
                    ? { ...msg, content: `Could not generate plan: ${data.message}` }
                    : msg
                )
              );
            }
          } catch { /* skip parse errors */ }
        }
      }
    } catch (error) {
      console.error("Planner error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: "assistant",
          content: "Could not connect to planner. Please check the backend.",
          time: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setIsPlannerLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full relative">
      <ChatSidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        currentSessionId={currentSessionId}
        onSelectSession={(id) => setCurrentSessionId(id)}
        onNewChat={clearChat}
        onSearchClick={() => setIsSearchOpen(true)}
      />
      {isSidebarOpen && (
        <div
          className="chat-sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      <div className="flex-1 flex flex-col relative h-full overflow-hidden">
        {!isSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(true)}
            style={{
              position: "absolute",
              left: 24,
              top: 24,
              zIndex: 20,
              padding: 8,
              borderRadius: 8,
              backgroundColor: "#111827",
              border: "1px solid #1f222e",
              color: "#9ca3af",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s",
            }}
            className="chat-sidebar-open-btn"
            title="Open Sidebar"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#1a1f2e";
              e.currentTarget.style.color = "#ffffff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#111827";
              e.currentTarget.style.color = "#9ca3af";
            }}
          >
            <svg style={{ width: 20, height: 20 }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
          </button>
        )}

        {/* Messages */}
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="welcome-container desktop-only">
              <div className="welcome-icon">⚡</div>
              <h2>Welcome to easyLyf</h2>
              <p>
                I&apos;m your Personal AI Operating System. I remember context and help organize your daily life!
              </p>
              <div className="suggestion-chips">
                {DESKTOP_SUGGESTIONS.map((s, i) => (
                  <button key={i} className="suggestion-chip" onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`message ${msg.role}`}>
                <div className="message-avatar">{msg.role === "assistant" ? "⚡" : "👤"}</div>
                <div>
                  <div className="message-bubble">
                    {msg.plannerData ? (
                      <PlannerCard
                        data={msg.plannerData}
                        onAccept={() => {
                          sendMessage("I accept this day plan. Please add all the events to my calendar.");
                        }}
                        onModify={() => {
                          textareaRef.current?.focus();
                        }}
                      />
                    ) : (
                      <>
                        {msg.content}
                        {msg.toolUsed === "get_tasks" && msg.toolResult?.tasks && <TaskWidget tasks={msg.toolResult.tasks} />}
                        {msg.toolUsed === "create_task" && msg.toolResult?.task && <TaskWidget tasks={[msg.toolResult.task]} />}
                        {msg.toolUsed === "get_reminders" && msg.toolResult?.reminders && <ReminderWidget reminders={msg.toolResult.reminders} />}
                        {msg.toolUsed === "create_reminder" && msg.toolResult?.reminder && <ReminderWidget reminders={[msg.toolResult.reminder]} />}
                        {msg.toolUsed === "get_calendar_events" && msg.toolResult?.events && <CalendarWidget events={msg.toolResult.events} />}
                        {msg.toolUsed === "create_calendar_event" && msg.toolResult?.event && <CalendarWidget events={[msg.toolResult.event]} />}
                      </>
                    )}
                  </div>
                  {msg.time && <div className="message-time">{msg.time}</div>}
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="message assistant">
              <div className="message-avatar">⚡</div>
              <div className="message-bubble">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          {isPlannerLoading && (
            <div className="message assistant">
              <div className="message-avatar">⚡</div>
              <div className="message-bubble">
                <PlannerLoading />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="chatgpt-input-area">
          <div className="chatgpt-box-input-wrapper">
            <textarea
              ref={textareaRef}
              className="chatgpt-box-textarea"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              disabled={isLoading}
              rows={1}
              style={{ resize: "none" }}
            />
            <div className="chatgpt-box-bottom-bar">
              <div className="chatgpt-box-left-actions" style={{ position: "relative" }}>
                <button
                  className="chatgpt-box-plus-btn"
                  title="Features"
                  onClick={() => setIsPlusMenuOpen(!isPlusMenuOpen)}
                >
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="16" width="16"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </button>

                {isPlusMenuOpen && (
                  <div style={{
                    position: "absolute",
                    bottom: "100%",
                    left: 0,
                    marginBottom: "8px",
                    backgroundColor: "#1e1e24",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    padding: "4px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                    display: "flex",
                    flexDirection: "column",
                    minWidth: "150px",
                    zIndex: 50
                  }}>
                    <button
                      onClick={triggerPlanner}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#ececec",
                        padding: "10px 12px",
                        textAlign: "left",
                        cursor: "pointer",
                        borderRadius: "6px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "14px",
                        transition: "background-color 0.2s"
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)"}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                    >
                      📅 Planner
                    </button>
                  </div>
                )}
              </div>

              <div className="chatgpt-box-right-actions">
                <div
                  className="chatgpt-box-model-selector"
                  onClick={(e) => {
                    const selectEl = e.currentTarget.querySelector('select');
                    if (selectEl && typeof selectEl.showPicker === 'function') {
                      selectEl.showPicker();
                    }
                  }}
                >
                  <span className="chatgpt-box-model-logo">⚡</span>
                  <select
                    className="chatgpt-box-model-select-inline"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                  >
                    <option value="gemini-2.5-flash-lite">Flash Lite 2.5</option>
                    <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                    <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                    <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                    <option value="gemini-2.0-flash-lite">Flash Lite 2.0</option>
                    <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                  </select>
                </div>

                <button
                  className={`chatgpt-box-soundwave-btn ${input.trim() ? "active" : ""}`}
                  onClick={() => sendMessage()}
                  disabled={!input.trim() && !isLoading}
                >
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="16" width="16"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modern Search Overlay Modal */}
      {isSearchOpen && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          backdropFilter: "blur(8px)",
          zIndex: 100,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif"
        }}>
          <div style={{
            width: 550,
            maxHeight: "80vh",
            backgroundColor: "#1e1e24",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: 16,
            padding: 24,
            display: "flex",
            flexDirection: "column",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)"
          }}>
            <div style={{ display: "flex", justifyContent: "between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, color: "#fff", fontSize: 18 }}>Search Messages</h3>
              <button
                onClick={() => { setIsSearchOpen(false); setSearchResults([]); }}
                style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 14 }}
              >
                Close
              </button>
            </div>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              <input
                type="text"
                placeholder="Search keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                style={{
                  flex: 1,
                  padding: "10px 14px",
                  borderRadius: 8,
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#fff",
                  outline: "none"
                }}
              />
              <button
                onClick={handleSearch}
                style={{
                  padding: "10px 16px",
                  borderRadius: 8,
                  backgroundColor: "#a5b4fc",
                  color: "#1e1e24",
                  fontWeight: 600,
                  border: "none",
                  cursor: "pointer"
                }}
              >
                Search
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
              {searchResults.length === 0 ? (
                <div style={{ color: "#6b7280", textAlign: "center", padding: "20px 0" }}>No results found.</div>
              ) : (
                searchResults.map((res, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      setCurrentSessionId(res.session_id);
                      setIsSearchOpen(false);
                    }}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      backgroundColor: "rgba(255, 255, 255, 0.02)",
                      border: "1px solid rgba(255, 255, 255, 0.05)",
                      cursor: "pointer",
                      transition: "all 0.2s"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.02)"}
                  >
                    <div style={{ fontSize: 12, color: "#a5b4fc", marginBottom: 4 }}>{res.session_title}</div>
                    <div style={{ fontSize: 13, color: "#fff" }}>{res.content}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
