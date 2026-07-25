"use client";

import { apiFetch } from "@/lib/api";
import React, { useState, useEffect, useRef } from 'react';

interface ChatSession {
  id: string;
  title: string;
  created_at?: string;
  updated_at?: string;
}

interface ChatSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  currentSessionId: string | null;
  onSelectSession: (id: string | null) => void;
  onNewChat: () => void;
  onSearchClick: () => void;
}

export default function ChatSidebar({
  isOpen,
  onToggle,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onSearchClick
}: ChatSidebarProps) {
  const [hoveredBtn, setHoveredBtn] = useState<string | null>(null);
  const [hoveredChat, setHoveredChat] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [sessionsError, setSessionsError] = useState<string | null>(null);

  // Edit & Delete Action Menu States
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  
  const menuRef = useRef<HTMLDivElement>(null);

  // Close context menu if clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch recent sessions from MongoDB backend
  const fetchSessions = async () => {
    try {
      const res = await apiFetch("http://127.0.0.1:8000/api/chat/sessions");
      if (!res.ok) {
        setSessionsError("Couldn't load chat history — storage is temporarily unavailable.");
        return;
      }
      const data = await res.json();
      if (data.success && data.sessions) {
        setSessions(data.sessions);
        setSessionsError(null);
      }
    } catch (e) {
      console.error("Failed to load MongoDB chat sessions", e);
      setSessionsError("Couldn't load chat history — check your connection.");
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 5000);
    return () => clearInterval(interval);
  }, []);

  // Rename action
  const handleRename = async (sessionId: string) => {
    if (!editTitle.trim()) return;
    try {
      const res = await apiFetch(`http://127.0.0.1:8000/api/chat/session/${sessionId}?title=${encodeURIComponent(editTitle.trim())}`, {
        method: "PUT"
      });
      const data = await res.json();
      if (data.success) {
        setEditingId(null);
        setActiveMenuId(null);
        fetchSessions();
      }
    } catch (e) {
      console.error("Failed to rename session", e);
    }
  };

  // Delete action
  const handleDelete = async (sessionId: string) => {
    if (!confirm("Are you sure you want to delete this conversation?")) return;
    try {
      const res = await apiFetch(`http://127.0.0.1:8000/api/chat/session/${sessionId}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        if (currentSessionId === sessionId) {
          onSelectSession(null);
        }
        setActiveMenuId(null);
        fetchSessions();
      }
    } catch (e) {
      console.error("Failed to delete session", e);
    }
  };

  return (
    <div className="chat-sidebar-container" style={{
      width: isOpen ? 300 : 0,
      minWidth: isOpen ? 300 : 0,
      height: '100vh',
      backgroundColor: 'rgba(255, 255, 255, 0.02)',
      backdropFilter: 'blur(10px)',
      borderRight: isOpen ? '1px solid rgba(255, 255, 255, 0.05)' : 'none',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      color: '#d1d5db',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      position: 'relative',
      zIndex: 10,
      overflow: 'hidden',
      transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '24px 20px 16px 20px',
      }}>
        <h2 style={{
          fontSize: 20,
          fontWeight: 700,
          color: '#ffffff',
          margin: 0,
        }}>Chat</h2>
        <button
          style={{
            background: 'none',
            border: 'none',
            color: hoveredBtn === 'toggle' ? '#ffffff' : '#9ca3af',
            cursor: 'pointer',
            padding: 4,
            transition: 'color 0.2s',
          }}
          title="Close Sidebar"
          onClick={onToggle}
          onMouseEnter={() => setHoveredBtn('toggle')}
          onMouseLeave={() => setHoveredBtn(null)}
        >
          <svg style={{ width: 20, height: 20 }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="9" y1="3" x2="9" y2="21" />
          </svg>
        </button>
      </div>

      {/* Action Buttons Box */}
      <div style={{ padding: '0 12px', marginBottom: 24 }}>
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          borderRadius: 12,
          border: '1px solid rgba(255, 255, 255, 0.05)',
          overflow: 'hidden',
        }}>
          {/* New Chat Button */}
          <button
            onClick={onNewChat}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              padding: 12,
              backgroundColor: hoveredBtn === 'newchat' ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              border: 'none',
              borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={() => setHoveredBtn('newchat')}
            onMouseLeave={() => setHoveredBtn(null)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <svg style={{ width: 16, height: 16, color: hoveredBtn === 'newchat' ? '#fff' : '#9ca3af' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span style={{
                fontSize: 14,
                fontWeight: 500,
                color: hoveredBtn === 'newchat' ? '#ffffff' : '#e5e7eb',
              }}>New Chat</span>
            </div>
          </button>

          {/* Search Chats Button */}
          <button
            onClick={onSearchClick}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              padding: 12,
              backgroundColor: hoveredBtn === 'search' ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={() => setHoveredBtn('search')}
            onMouseLeave={() => setHoveredBtn(null)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <svg style={{ width: 16, height: 16, color: hoveredBtn === 'search' ? '#fff' : '#9ca3af' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span style={{
                fontSize: 14,
                fontWeight: 500,
                color: hoveredBtn === 'search' ? '#ffffff' : '#e5e7eb',
              }}>Search chats</span>
            </div>
          </button>
        </div>
      </div>

      {/* Recents Section */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '0 12px 16px 12px',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        position: 'relative'
      }}>
        <h3 style={{
          fontSize: 12,
          fontWeight: 700,
          color: '#94a3b8',
          textTransform: 'uppercase' as const,
          letterSpacing: '1px',
          marginBottom: 20,
          padding: '0 8px',
        }}>Recent Chats</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {sessionsError ? (
            <div style={{ padding: '0 8px', fontSize: 13, color: '#f87171' }}>{sessionsError}</div>
          ) : sessions.length === 0 ? (
            <div style={{ padding: '0 8px', fontSize: 13, color: '#6b7280' }}>No recent chats</div>
          ) : (
            sessions.map((session) => {
              const isActive = currentSessionId === session.id;
              const isHovered = hoveredChat === session.id;
              const isEditing = editingId === session.id;
              
              return (
                <div
                  key={session.id}
                  onMouseEnter={() => setHoveredChat(session.id)}
                  onMouseLeave={() => setHoveredChat(null)}
                  style={{
                    position: 'relative',
                    width: '100%',
                    borderRadius: 8,
                    overflow: 'visible',
                    backgroundColor: isActive
                      ? 'rgba(255, 255, 255, 0.05)'
                      : isHovered
                        ? 'rgba(255, 255, 255, 0.03)'
                        : 'transparent',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {isEditing ? (
                    <div style={{ display: 'flex', alignItems: 'center', padding: 8, gap: 6 }}>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleRename(session.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        style={{
                          flex: 1,
                          backgroundColor: '#111827',
                          border: '1px solid #3b82f6',
                          color: '#fff',
                          padding: '4px 8px',
                          borderRadius: 4,
                          fontSize: 13,
                          outline: 'none'
                        }}
                        autoFocus
                      />
                      <button
                        onClick={() => handleRename(session.id)}
                        style={{
                          border: 'none', background: '#3b82f6', color: '#fff', 
                          padding: '4px 8px', borderRadius: 4, cursor: 'pointer', fontSize: 11
                        }}
                      >
                        ✓
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <button
                        onClick={() => onSelectSession(session.id)}
                        style={{
                          flex: 1,
                          padding: 10,
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: 13,
                          textAlign: 'left' as const,
                          color: isActive ? 'white' : isHovered ? '#cbd5e1' : '#94a3b8',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {session.title}
                      </button>

                      {/* Hover action three-dots trigger */}
                      {(isHovered || activeMenuId === session.id) && (
                        <div style={{ display: 'flex', alignItems: 'center', paddingRight: 8 }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(activeMenuId === session.id ? null : session.id);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#9ca3af',
                              cursor: 'pointer',
                              padding: '4px 6px',
                              borderRadius: 4,
                              display: 'flex',
                              alignItems: 'center',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
                            onMouseLeave={(e) => e.currentTarget.style.color = '#9ca3af'}
                            title="Options"
                          >
                            <svg style={{ width: 14, height: 14 }} fill="currentColor" viewBox="0 0 24 24">
                              <circle cx="12" cy="5" r="2"/>
                              <circle cx="12" cy="12" r="2"/>
                              <circle cx="12" cy="19" r="2"/>
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Context Actions Menu popover */}
                  {activeMenuId === session.id && (
                    <div
                      ref={menuRef}
                      style={{
                        position: 'absolute',
                        right: 8,
                        top: 36,
                        backgroundColor: '#1f2937',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: 8,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
                        zIndex: 50,
                        width: 100,
                        overflow: 'hidden'
                      }}
                    >
                      <button
                        onClick={() => {
                          setEditingId(session.id);
                          setEditTitle(session.title);
                          setActiveMenuId(null);
                        }}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          background: 'none',
                          border: 'none',
                          color: '#e5e7eb',
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontSize: 12,
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(session.id)}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontSize: 12,
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        div::-webkit-scrollbar { display: none; }
      `}} />
    </div>
  );
}
