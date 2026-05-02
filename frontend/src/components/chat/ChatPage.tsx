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

const SUGGESTIONS = [
  "Add a task to buy groceries 🛒",
  "Remind me to call mom at 6 PM ⏰",
  "Show me my upcoming reminders 🔔",
  "I need to prepare a presentation by Friday",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash-lite");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
      {/* Header */}
      <div className="chat-header">
        <div>
          <h1>Hey there! 👋</h1>
          <div className="greeting">How can I help you today?</div>
        </div>
        
        <div className="header-actions">
          <div className="model-selector-wrapper">
            <span className="model-label">Model:</span>
            <select 
              className="model-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              <option value="gemini-3.1-flash-lite-preview">Gemini 3.1 Flash Lite 🚀</option>
              <option value="gemini-2.5-flash">Gemini 2.5 Flash ⚡</option>
              <option value="gemini-2.5-flash-lite">Gemini 2.5 Flash Lite</option>
              <option value="gemini-flash-latest">Gemini 1.5 Flash (Latest)</option>
            </select>
          </div>
          <button className="new-chat-btn" onClick={clearChat}>
            ✨ New Chat
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="welcome-container">
            <div className="welcome-icon">⚡</div>
            <h2>Welcome to easyLyf</h2>
            <p>
              I&apos;m your Personal AI Operating System. I can help you manage
              tasks, remember conversations, and organize your daily life. Just
              start talking!
            </p>
            <div className="suggestion-chips">
              {SUGGESTIONS.map((s, i) => (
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

      {/* Input */}
      <div className="chat-input-area">
        <div className="chat-input-wrapper">
          <input
            className="chat-input"
            placeholder="Message easyLyf AI..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          <div className="input-actions">
            <button className="input-action-btn" title="Attach file">
              📎
            </button>
            <button className="input-action-btn" title="Voice input">
              🎤
            </button>
            <button
              className="send-btn"
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              title="Send message"
            >
              ➤
            </button>
          </div>
        </div>
        <div className="chat-disclaimer">
          easyLyf AI can make mistakes. Consider checking important information.
        </div>
      </div>
    </>
  );
}
