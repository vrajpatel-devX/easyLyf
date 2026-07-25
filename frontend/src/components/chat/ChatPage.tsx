"use client";

import { apiFetch } from "@/lib/api";
import { useState, useRef, useEffect } from "react";
import TaskWidget from "../tasks/TaskWidget";
import ReminderWidget from "../reminders/ReminderWidget";
import CalendarWidget from "../calendar/CalendarWidget";
import PlannerCard, { PlannerLoading } from "./PlannerCard";
import ChatSidebar from "./ChatSidebar";
import VoiceRecordingOverlay from "./VoiceRecordingOverlay";
import SearchOverlayModal from "./SearchOverlayModal";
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

  // Voice Agent States
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [sttLoading, setSttLoading] = useState(false);
  const [autoTtsEnabled, setAutoTtsEnabled] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("easyLyf_autoTtsEnabled") === "true";
    }
    return false;
  });
  const [playingMessageId, setPlayingMessageId] = useState<string | number | null>(null);

  // Voice Agent Refs
  const mediaRecorderRef = useRef<any>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioTimerRef = useRef<any>(null);
  const audioPlaybackRef = useRef<HTMLAudioElement | null>(null);

  // Save Auto TTS preference
  useEffect(() => {
    localStorage.setItem("easyLyf_autoTtsEnabled", String(autoTtsEnabled));
  }, [autoTtsEnabled]);

  // Clean up audio playback on unmount
  useEffect(() => {
    return () => {
      if (audioPlaybackRef.current) {
        audioPlaybackRef.current.pause();
      }
      if (audioTimerRef.current) {
        clearInterval(audioTimerRef.current);
      }
    };
  }, []);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // Session id we adopted mid-stream — reloading its history would clobber the
  // reply still being streamed into the list, so the load effect skips it once.
  const skipNextLoadRef = useRef<string | null>(null);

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
      if (skipNextLoadRef.current === currentSessionId) {
        skipNextLoadRef.current = null;
        return;
      }
      loadSessionHistory(currentSessionId);
    } else {
      setMessages([]);
    }
  }, [currentSessionId]);

  const loadSessionHistory = async (sessionId: string) => {
    try {
      const res = await apiFetch(`${API_BASE}/api/chat/session/${sessionId}`);
      if (res.status === 404) {
        // Session no longer exists for this account (e.g. stale id kept in
        // localStorage after the user record was recreated). Drop it and start fresh.
        console.warn("Stale chat session id discarded:", sessionId);
        setCurrentSessionId(null);
        setMessages([]);
        return;
      }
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

  const playTts = async (text: string, messageId: string | number) => {
    try {
      setPlayingMessageId(messageId);
      if (audioPlaybackRef.current) {
        audioPlaybackRef.current.pause();
        audioPlaybackRef.current = null;
      }
      const response = await apiFetch(`${API_BASE}/api/chat/text-to-speech`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          language_code: "en-IN",
          speaker: "ritu"
        }),
      });

      if (!response.ok) throw new Error("TTS failed");
      const data = await response.json();
      const audioBase64 = data.audio_content || (data.audios && data.audios[0]);
      if (audioBase64) {
        const audioSrc = `data:audio/wav;base64,${audioBase64}`;
        const audio = new Audio(audioSrc);
        audioPlaybackRef.current = audio;
        audio.onended = () => {
          setPlayingMessageId(null);
        };
        await audio.play();
      } else {
        setPlayingMessageId(null);
      }
    } catch (e) {
      console.error("Error playing TTS", e);
      setPlayingMessageId(null);
    }
  };

  const stopTts = () => {
    if (audioPlaybackRef.current) {
      audioPlaybackRef.current.pause();
      audioPlaybackRef.current = null;
    }
    setPlayingMessageId(null);
  };

  const startRecording = async () => {
    try {
      if (typeof window === "undefined" || !navigator.mediaDevices || !window.MediaRecorder) {
        alert("Audio recording is not supported in this browser.");
        return;
      }

      // Stop any running TTS playback
      stopTts();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setSttLoading(true);
        try {
          const formData = new FormData();
          formData.append("file", audioBlob, "audio.webm");

          const response = await apiFetch(`${API_BASE}/api/chat/speech-to-text`, {
            method: "POST",
            body: formData,
          });

          if (!response.ok) throw new Error("STT failed");
          const data = await response.json();
          if (data.transcript && data.transcript.trim()) {
            sendMessage(data.transcript);
          }
        } catch (e) {
          console.error("STT transcription failed", e);
        } finally {
          setSttLoading(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);

      audioTimerRef.current = setInterval(() => {
        setRecordingDuration((prev) => {
          if (prev >= 30) {
            stopRecording(true);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (e) {
      console.error("Microphone access denied or error:", e);
      alert("Microphone access is required to record voice messages.");
    }
  };

  const stopRecording = (shouldSend: boolean) => {
    if (audioTimerRef.current) {
      clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      if (!shouldSend) {
        mediaRecorderRef.current.onstop = null;
      }
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track: any) => track.stop());
    }

    setIsRecording(false);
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
      const response = await apiFetch(`${API_BASE}/api/chat/`, {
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
            // Always adopt the id the server actually saved under — it may differ
            // from the one we sent if ours turned out to be stale.
            if (data.session_id && data.session_id !== currentSessionId) {
              skipNextLoadRef.current = data.session_id;
              setCurrentSessionId(data.session_id);
            }
          } else if (data.type === "tool") {
            toolUsed = data.tool;
            toolResult = data.result;
          } else if (data.type === "warning") {
            console.warn("Chat storage warning:", data.message);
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

      if (autoTtsEnabled && assistantContent) {
        playTts(assistantContent, assistantId);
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
      const res = await apiFetch(`${API_BASE}/api/chat/search?q=${encodeURIComponent(searchQuery)}`);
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
      const response = await apiFetch(`${API_BASE}/api/planner/`, {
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
              if (data.session_id && data.session_id !== currentSessionId) {
                skipNextLoadRef.current = data.session_id;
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
                      <div className="flex flex-col gap-2 relative">
                        <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
                        {msg.role === "assistant" && msg.content && (
                          <div className="assistant-voice-controls" style={{ marginTop: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
                            {playingMessageId === msg.id ? (
                              <button 
                                className="voice-btn stop-btn" 
                                onClick={stopTts}
                                title="Stop Speech"
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  background: "rgba(239, 68, 68, 0.15)",
                                  border: "1px solid rgba(239, 68, 68, 0.3)",
                                  borderRadius: "12px",
                                  padding: "4px 10px",
                                  color: "#f87171",
                                  cursor: "pointer",
                                  fontSize: "12px",
                                  fontWeight: 500,
                                  transition: "all 0.2s"
                                }}
                              >
                                <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" /></svg>
                                <span>Stop</span>
                                <div className="mini-soundwave" style={{ display: "flex", gap: "2px", alignItems: "center" }}>
                                  <span style={{ width: "2px", height: "8px", backgroundColor: "#f87171", animation: "bounceMini 0.8s infinite alternate" }}></span>
                                  <span style={{ width: "2px", height: "12px", backgroundColor: "#f87171", animation: "bounceMini 0.8s infinite alternate 0.2s" }}></span>
                                  <span style={{ width: "2px", height: "6px", backgroundColor: "#f87171", animation: "bounceMini 0.8s infinite alternate 0.4s" }}></span>
                                </div>
                              </button>
                            ) : (
                              <button 
                                className="voice-btn play-btn" 
                                onClick={() => playTts(msg.content, msg.id)}
                                title="Speak Response"
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  background: "rgba(255, 255, 255, 0.05)",
                                  border: "1px solid rgba(255, 255, 255, 0.1)",
                                  borderRadius: "12px",
                                  padding: "4px 10px",
                                  color: "#d1d5db",
                                  cursor: "pointer",
                                  fontSize: "12px",
                                  fontWeight: 500,
                                  transition: "all 0.2s"
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                                  e.currentTarget.style.color = "#ffffff";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                                  e.currentTarget.style.color = "#d1d5db";
                                }}
                              >
                                <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                                <span>Listen</span>
                              </button>
                            )}
                          </div>
                        )}
                        {msg.toolUsed === "get_tasks" && msg.toolResult?.tasks && <TaskWidget tasks={msg.toolResult.tasks} />}
                        {msg.toolUsed === "create_task" && msg.toolResult?.task && <TaskWidget tasks={[msg.toolResult.task]} />}
                        {msg.toolUsed === "get_reminders" && msg.toolResult?.reminders && <ReminderWidget reminders={msg.toolResult.reminders} />}
                        {msg.toolUsed === "create_reminder" && msg.toolResult?.reminder && <ReminderWidget reminders={[msg.toolResult.reminder]} />}
                        {msg.toolUsed === "get_calendar_events" && msg.toolResult?.events && <CalendarWidget events={msg.toolResult.events} />}
                        {msg.toolUsed === "create_calendar_event" && msg.toolResult?.event && <CalendarWidget events={[msg.toolResult.event]} />}
                      </div>
                    )}
                  </div>
                  {msg.time && <div className="message-time">{msg.time}</div>}
                </div>
              </div>
            ))
          )}
          {sttLoading && (
            <div className="message user">
              <div className="message-avatar">👤</div>
              <div className="message-bubble" style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255,255,255,0.05)" }}>
                <span style={{ animation: "pulse 1.5s infinite" }}>🎙️</span>
                <span style={{ color: "#9ca3af", fontSize: "14px" }}>Transcribing your voice...</span>
              </div>
            </div>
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
                  className="chatgpt-box-vol-btn"
                  title={autoTtsEnabled ? "Mute Voice Output" : "Enable Auto Voice Output"}
                  onClick={() => setAutoTtsEnabled(!autoTtsEnabled)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: autoTtsEnabled ? "#a5b4fc" : "#8e8e8f",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    transition: "color 0.2s, background-color 0.2s",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.05)"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  {autoTtsEnabled ? (
                    <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="16" width="16">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                    </svg>
                  ) : (
                    <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="16" width="16">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                      <line x1="23" y1="9" x2="17" y2="15"></line>
                      <line x1="17" y1="9" x2="23" y2="15"></line>
                    </svg>
                  )}
                </button>

                <button
                  className="chatgpt-box-mic-btn"
                  title="Voice Agent"
                  onClick={startRecording}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#8e8e8f",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    transition: "color 0.2s, background-color 0.2s",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.05)"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" height="16" width="16">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                    <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 19v4M8 23h8"></path>
                  </svg>
                </button>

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

        <VoiceRecordingOverlay
          isRecording={isRecording}
          recordingDuration={recordingDuration}
          onCancel={() => stopRecording(false)}
          onDone={() => stopRecording(true)}
        />
      </div>

      <SearchOverlayModal
        isOpen={isSearchOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchResults={searchResults}
        onSearch={handleSearch}
        onClose={() => {
          setIsSearchOpen(false);
          setSearchResults([]);
        }}
        onSelectSession={setCurrentSessionId}
      />
    </div>
  );
}
