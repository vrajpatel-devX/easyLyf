"use client";

import { useState, useRef, useEffect } from "react";
import TaskWidget from "../tasks/TaskWidget";
import ReminderWidget from "../reminders/ReminderWidget";
import CalendarWidget from "../calendar/CalendarWidget";

const API_BASE = "http://localhost:8000";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  toolUsed?: string;
  toolResult?: any;
  time?: string;
}

const DESKTOP_SUGGESTIONS = [
  "Add a task to buy groceries 🛒",
  "Remind me to call mom at 6 PM ⏰",
  "Show me my upcoming reminders 🔔",
  "I need to prepare a presentation by Friday",
];

const MOBILE_SUGGESTIONS = [
  { icon: "🖼️", text: "Create an image" },
  { icon: "✏️", text: "Write or edit" },
  { icon: "🌐", text: "Look something up" },
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash-lite");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    const now = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    // Add user message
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
          model: selectedModel
        }),
      });

      if (!response.ok) throw new Error("Failed to get response");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let assistantContent = "";
      let toolUsed: string | undefined;
      let toolResult: any;

      // Create placeholder assistant message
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

      // Read SSE stream
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = JSON.parse(line.slice(6));

          if (data.type === "tool") {
            toolUsed = data.tool;
            toolResult = data.result;
          } else if (data.type === "text") {
            assistantContent += data.content;
            // Update the assistant message in real-time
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
          content:
            "⚠️ Could not connect to the backend. Make sure the FastAPI server is running on http://localhost:8000",
          time: new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = async () => {
    try {
      await fetch(`${API_BASE}/api/chat/history`, { method: "DELETE" });
      setMessages([]);
    } catch (error) {
      console.error("Failed to clear chat:", error);
    }
  };

  return (
    <>
      {/* Desktop Header */}
      <div className="chat-header desktop-only">
        <div>
          <h1>Hey there! 👋</h1>
          <div className="greeting">How can I help you today?</div>
        </div>

        <div className="header-actions">
          <button className="new-chat-btn" onClick={clearChat}>
            ✨ New Chat
          </button>
        </div>
      </div>

      {/* Mobile Header (ChatGPT Style) */}
      <div className="chatgpt-header mobile-only">
        <div className="chatgpt-header-left" style={{ width: '100%', justifyContent: 'center', position: 'relative' }}>
          <div className="chatgpt-header-logo">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <button className="chatgpt-new-chat-btn" onClick={clearChat} title="New Chat" style={{ position: 'absolute', right: 0 }}>
            <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.length === 0 ? (
          <>
            {/* Desktop Welcome Container */}
            <div className="welcome-container desktop-only">
              <div className="welcome-icon">⚡</div>
              <h2>Welcome to easyLyf</h2>
              <p>
                I&apos;m your Personal AI Operating System. I can help you manage
                tasks, remember conversations, and organize your daily life. Just
                start talking!
              </p>
              <div className="suggestion-chips">
                {DESKTOP_SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    className="suggestion-chip"
                    onClick={() => sendMessage(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Welcome Container (ChatGPT Style) */}
            <div className="chatgpt-welcome-container mobile-only">
              <h2 className="chatgpt-welcome-text">What do you want to know?</h2>
            </div>
          </>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div className="message-avatar">
                {msg.role === "assistant" ? "⚡" : "👤"}
              </div>
              <div>
                <div className="message-bubble">
                  {msg.content}
                  {/* Render TaskWidget if AI returned tasks */}
                  {msg.toolUsed === "get_tasks" && msg.toolResult?.tasks && (
                    <TaskWidget tasks={msg.toolResult.tasks} />
                  )}
                  {msg.toolUsed === "create_task" &&
                    msg.toolResult?.task && (
                      <TaskWidget tasks={[msg.toolResult.task]} />
                    )}

                  {/* Render ReminderWidget if AI returned reminders */}
                  {msg.toolUsed === "get_reminders" && msg.toolResult?.reminders && (
                    <ReminderWidget reminders={msg.toolResult.reminders} />
                  )}
                  {msg.toolUsed === "create_reminder" &&
                    msg.toolResult?.reminder && (
                      <ReminderWidget reminders={[msg.toolResult.reminder]} />
                    )}

                  {/* Render CalendarWidget if AI returned events */}
                  {msg.toolUsed === "get_calendar_events" && msg.toolResult?.events && (
                    <CalendarWidget events={msg.toolResult.events} />
                  )}
                  {msg.toolUsed === "create_calendar_event" &&
                    msg.toolResult?.event && (
                      <CalendarWidget events={[msg.toolResult.event]} />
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

        <div ref={messagesEndRef} />
      </div>

      {/* Input (Box style card as requested) */}
      <div className="chatgpt-input-area">
        <div className="chatgpt-box-input-wrapper">
          <textarea
            ref={textareaRef}
            className="chatgpt-box-textarea"
            placeholder="Type @ for connectors and sources"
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
            {/* Left Actions */}
            <div className="chatgpt-box-left-actions">
              <button className="chatgpt-box-plus-btn" title="Attach file">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="16" width="16" xmlns="http://www.w3.org/2000/svg"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
              
              <div className="chatgpt-box-search-pill" title="Search options">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="14" width="14" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <span className="search-text">Search</span>
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="12" width="12" xmlns="http://www.w3.org/2000/svg"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>

              <button className="chatgpt-box-doc-btn" title="Document sources">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="16" width="16" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
              </button>
            </div>

            {/* Right Actions */}
            <div className="chatgpt-box-right-actions">
              <div className="chatgpt-box-model-selector">
                <span className="chatgpt-box-model-logo">⚡</span>
                <select 
                  className="chatgpt-box-model-select-inline"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                >
                  <option value="gemini-3.1-flash-lite-preview">Gemini 3.1</option>
                  <option value="gemini-2.5-flash">Gemini 2.5</option>
                  <option value="gemini-2.5-flash-lite">Flash Lite</option>
                </select>
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="12" width="12" className="select-chevron" xmlns="http://www.w3.org/2000/svg"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>

              <button className="chatgpt-box-mic-btn" title="Voice input">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="16" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
              </button>

              <button
                className={`chatgpt-box-soundwave-btn ${input.trim() ? 'active' : ''}`}
                onClick={() => sendMessage()}
                disabled={!input.trim() && !isLoading}
                title="Send / Voice mode"
              >
                {input.trim() ? (
                  /* Send Arrow */
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="16" width="16" xmlns="http://www.w3.org/2000/svg"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
                ) : (
                  /* Soundwave Bars SVG */
                  <svg viewBox="0 0 24 24" fill="currentColor" height="16" width="16" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="9" width="2" height="6" rx="1" />
                    <rect x="7" y="5" width="2" height="14" rx="1" />
                    <rect x="11" y="2" width="2" height="20" rx="1" />
                    <rect x="15" y="6" width="2" height="12" rx="1" />
                    <rect x="19" y="10" width="2" height="4" rx="1" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
