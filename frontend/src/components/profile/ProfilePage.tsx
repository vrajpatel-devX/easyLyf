"use client";

import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";

interface UserProfile {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

interface Memory {
  id: string;
  memory: string;
  created_at?: string;
}

interface SummarySection {
  title: string;
  content: string;
}

type SettingsSection = "account" | "memory";

const NAV_ITEMS: { id: SettingsSection; label: string; icon: string }[] = [
  { id: "account", label: "Account", icon: "👤" },
  { id: "memory", label: "Memory", icon: "🧠" },
];

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      style={{
        width: 44, height: 24, borderRadius: 999,
        background: enabled ? "linear-gradient(135deg,#3b82f6,#8b5cf6)" : "rgba(255,255,255,0.1)",
        border: "none", cursor: "pointer", position: "relative",
        transition: "background 0.25s", flexShrink: 0,
      }}
    >
      <span style={{
        position: "absolute", top: 3,
        left: enabled ? 23 : 3,
        width: 18, height: 18, borderRadius: "50%",
        background: "#fff", transition: "left 0.2s",
        boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
      }} />
    </button>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "11px 14px",
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 10, color: "#f1f5f9", fontSize: 14, outline: "none",
};

export default function ProfilePage() {
  const [section, setSection] = useState<SettingsSection>("account");

  // Account state
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [showPwSection, setShowPwSection] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Memory state
  const [memEnabled, setMemEnabled] = useState(true);
  const [summarySections, setSummarySections] = useState<SummarySection[]>([]);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryUpdatedAt, setSummaryUpdatedAt] = useState<string | null>(null);
  const [showManage, setShowManage] = useState(false);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [memListLoading, setMemListLoading] = useState(false);
  const [editingMemId, setEditingMemId] = useState<string | null>(null);
  const [editingMemText, setEditingMemText] = useState("");
  const [memMsg, setMemMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    const res = await apiFetch("/auth/me");
    if (res.ok) {
      const d = await res.json();
      setProfile(d); setEditName(d.name); setEditEmail(d.email);
    }
  };

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const res = await apiFetch("/auth/memory-summary");
      if (res.ok) {
        const d = await res.json();
        setSummarySections(d.sections || []);
        setSummaryUpdatedAt(d.updated_at || "just now");
      }
    } catch {}
    finally { setSummaryLoading(false); }
  }, []);

  const fetchMemories = useCallback(async () => {
    setMemListLoading(true);
    try {
      const res = await apiFetch("/auth/memories");
      if (res.ok) {
        const d = await res.json();
        setMemories(d.memories || []);
      }
    } finally { setMemListLoading(false); }
  }, []);

  useEffect(() => {
    if (section === "memory") {
      fetchSummary();
    }
  }, [section, fetchSummary]);

  useEffect(() => {
    if (showManage) fetchMemories();
  }, [showManage, fetchMemories]);

  const flash = (type: "ok" | "err", text: string) => {
    setMsg({ type, text }); setTimeout(() => setMsg(null), 3500);
  };
  const flashMem = (type: "ok" | "err", text: string) => {
    setMemMsg({ type, text }); setTimeout(() => setMemMsg(null), 3000);
  };

  const handleSave = async () => {
    setIsSaving(true); setMsg(null);
    const payload: Record<string, string> = {};
    if (editName !== profile?.name) payload.name = editName;
    if (editEmail !== profile?.email) payload.email = editEmail;
    if (showPwSection && newPw) {
      if (newPw !== confirmPw) { flash("err", "Passwords don't match"); setIsSaving(false); return; }
      if (newPw.length < 6) { flash("err", "Password must be at least 6 characters"); setIsSaving(false); return; }
      payload.current_password = currentPw;
      payload.new_password = newPw;
    }
    if (!Object.keys(payload).length) { flash("ok", "Nothing to change"); setIsSaving(false); return; }
    const res = await apiFetch("/auth/me", { method: "PUT", body: JSON.stringify(payload) });
    if (res.ok) {
      const d = await res.json();
      setProfile(d); setEditName(d.name); setEditEmail(d.email);
      setCurrentPw(""); setNewPw(""); setConfirmPw(""); setShowPwSection(false);
      flash("ok", "Saved successfully!");
    } else {
      const e = await res.json(); flash("err", e.detail || "Failed to save");
    }
    setIsSaving(false);
  };

  const handleDeleteMem = async (id: string) => {
    const res = await apiFetch(`/auth/memories/${id}`, { method: "DELETE" });
    if (res.ok) { setMemories(m => m.filter(x => x.id !== id)); flashMem("ok", "Memory deleted"); }
    else flashMem("err", "Failed to delete");
  };

  const handleUpdateMem = async (id: string) => {
    const res = await apiFetch(`/auth/memories/${id}`, { method: "PUT", body: JSON.stringify({ text: editingMemText }) });
    if (res.ok) {
      setMemories(m => m.map(x => x.id === id ? { ...x, memory: editingMemText } : x));
      setEditingMemId(null); flashMem("ok", "Memory updated");
    } else flashMem("err", "Failed to update");
  };

  const handleClearAll = async () => {
    if (!confirm("Delete ALL memories? This cannot be undone.")) return;
    const res = await apiFetch("/auth/memories", { method: "DELETE" });
    if (res.ok) { setMemories([]); setSummarySections([]); flashMem("ok", "All memories cleared"); }
    else flashMem("err", "Failed to clear");
  };

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>

      {/* ── Left nav ── */}
      <div style={{
        width: 210, minWidth: 210, height: "100%", overflowY: "auto",
        background: "rgba(255,255,255,0.015)",
        borderRight: "1px solid rgba(255,255,255,0.05)",
        padding: "28px 10px",
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#475569", letterSpacing: "1px", textTransform: "uppercase", padding: "0 10px 14px" }}>
          Settings
        </div>
        {NAV_ITEMS.map(item => (
          <button key={item.id} onClick={() => setSection(item.id)} style={{
            display: "flex", alignItems: "center", gap: 10,
            width: "100%", padding: "10px 12px", borderRadius: 10,
            background: section === item.id ? "rgba(59,130,246,0.1)" : "none",
            border: section === item.id ? "1px solid rgba(59,130,246,0.18)" : "1px solid transparent",
            color: section === item.id ? "#60a5fa" : "#94a3b8",
            fontSize: 14, fontWeight: 500, cursor: "pointer",
            textAlign: "left", transition: "all 0.15s", marginBottom: 2,
          }}>
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>

      {/* ── Right content ── */}
      <div style={{ flex: 1, height: "100%", overflowY: "auto", padding: "40px 48px", scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>
        <div style={{ maxWidth: 580 }}>

          {/* ══ ACCOUNT ══ */}
          {section === "account" && (
            <>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>Account</h1>
              <p style={{ fontSize: 13, color: "#64748b", marginBottom: 32 }}>Manage your personal information and password.</p>

              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                  {profile?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: "#f1f5f9" }}>{profile?.name}</div>
                  <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>
                    Member since {profile?.created_at ? new Date(profile.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : "—"}
                  </div>
                </div>
              </div>

              {[{ label: "Full Name", value: editName, onChange: setEditName, type: "text" }, { label: "Email Address", value: editEmail, onChange: setEditEmail, type: "email" }].map(field => (
                <div key={field.label} style={{ marginBottom: 18 }}>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.6px" }}>{field.label}</label>
                  <input type={field.type} value={field.value} onChange={e => field.onChange(e.target.value)} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = "rgba(59,130,246,0.45)")}
                    onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
                  />
                </div>
              ))}

              <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 20, marginTop: 4, marginBottom: 20 }}>
                <button onClick={() => setShowPwSection(p => !p)} style={{ background: "none", border: "none", color: "#3b82f6", fontSize: 13, fontWeight: 500, cursor: "pointer", padding: 0 }}>
                  {showPwSection ? "▾ Hide password change" : "▸ Change password"}
                </button>
              </div>

              {showPwSection && (
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 12, padding: 20, marginBottom: 24 }}>
                  {[{ label: "Current Password", val: currentPw, set: setCurrentPw, ph: "Enter current password" }, { label: "New Password", val: newPw, set: setNewPw, ph: "Min 6 characters" }, { label: "Confirm New Password", val: confirmPw, set: setConfirmPw, ph: "Must match new password" }].map(f => (
                    <div key={f.label} style={{ marginBottom: 14 }}>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.6px" }}>{f.label}</label>
                      <input type="password" value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.ph} style={inputStyle} />
                    </div>
                  ))}
                </div>
              )}

              {msg && (
                <div style={{ padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 16, background: msg.type === "ok" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${msg.type === "ok" ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.25)"}`, color: msg.type === "ok" ? "#4ade80" : "#f87171" }}>
                  {msg.type === "ok" ? "✓" : "✕"} {msg.text}
                </div>
              )}

              <div style={{ display: "flex", gap: 12, marginBottom: 40 }}>
                <button onClick={handleSave} disabled={isSaving} style={{ flex: 1, padding: "12px 0", background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", border: "none", borderRadius: 10, color: "#fff", fontSize: 14, fontWeight: 600, cursor: isSaving ? "not-allowed" : "pointer", opacity: isSaving ? 0.7 : 1 }}>
                  {isSaving ? "Saving…" : "Save Changes"}
                </button>
                <button onClick={() => { localStorage.removeItem("token"); window.location.href = "/auth"; }} style={{ padding: "12px 20px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, color: "#f87171", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  Sign Out
                </button>
              </div>

              <div style={{ background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.1)", borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#f87171", marginBottom: 6 }}>Danger Zone</div>
                <p style={{ fontSize: 13, color: "#64748b", marginBottom: 14 }}>Permanently delete your account and all data.</p>
                <button onClick={async () => { if (!confirm("Delete account? This is irreversible.")) return; const r = await apiFetch("/auth/me", { method: "DELETE" }); if (r.ok) { localStorage.removeItem("token"); window.location.href = "/auth"; } }} style={{ padding: "9px 18px", background: "none", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, color: "#f87171", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
                  Delete Account
                </button>
              </div>
            </>
          )}

          {/* ══ MEMORY ══ */}
          {section === "memory" && (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: "#f1f5f9" }}>Memory</h1>
                <button onClick={fetchSummary} title="Refresh summary" style={{ background: "none", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, color: "#64748b", fontSize: 12, padding: "5px 12px", cursor: "pointer" }}>
                  ↻ Refresh
                </button>
              </div>
              <p style={{ fontSize: 13, color: "#64748b", marginBottom: 24 }}>
                easyLyf learns important things about you from your conversations to give you more personalised responses.
              </p>

              {/* Enable toggle */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, marginBottom: 28 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9" }}>Enable Memory</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Allow easyLyf to remember things across conversations.</div>
                </div>
                <Toggle enabled={memEnabled} onChange={setMemEnabled} />
              </div>

              {/* Memory Summary Card */}
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden", marginBottom: 24 }}>
                {/* Card header */}
                <div style={{ padding: "18px 22px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <span style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9" }}>Memory Summary</span>
                    {summaryUpdatedAt && !summaryLoading && (
                      <span style={{ marginLeft: 12, fontSize: 12, color: "#64748b" }}>Updated {summaryUpdatedAt}</span>
                    )}
                  </div>
                  <button
                    onClick={() => { setShowManage(v => !v); }}
                    style={{ background: "none", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#94a3b8", fontSize: 12, fontWeight: 500, padding: "6px 14px", cursor: "pointer" }}
                  >
                    {showManage ? "Hide list" : "Manage"}
                  </button>
                </div>

                {/* Summary body */}
                <div style={{ padding: "22px 22px" }}>
                  {summaryLoading ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#64748b", fontSize: 13 }}>
                      <div style={{ width: 14, height: 14, border: "2px solid rgba(59,130,246,0.3)", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                      Generating summary from your memories…
                      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                    </div>
                  ) : summarySections.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "24px 0" }}>
                      <div style={{ fontSize: 28, marginBottom: 10 }}>🧠</div>
                      <div style={{ fontSize: 14, color: "#94a3b8", fontWeight: 500 }}>No memories yet</div>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 6 }}>Chat with easyLyf and it will start remembering important things about you.</div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                      {summarySections.map((sec, i) => (
                        <div key={i}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "#e2e8f0", marginBottom: 6 }}>{sec.title}</div>
                          <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: "1.7" }}>{sec.content}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* ── Individual Memories Manage Panel ── */}
              {showManage && (
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "18px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>
                      All Memories
                      <span style={{ marginLeft: 8, fontSize: 12, color: "#64748b", fontWeight: 400 }}>({memories.length})</span>
                    </div>
                    {memories.length > 0 && (
                      <button onClick={handleClearAll} style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", borderRadius: 8, color: "#f87171", fontSize: 12, padding: "5px 12px", cursor: "pointer" }}>
                        Clear All
                      </button>
                    )}
                  </div>

                  {memMsg && (
                    <div style={{ padding: "9px 14px", borderRadius: 9, fontSize: 13, marginBottom: 12, background: memMsg.type === "ok" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${memMsg.type === "ok" ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}`, color: memMsg.type === "ok" ? "#4ade80" : "#f87171" }}>
                      {memMsg.type === "ok" ? "✓" : "✕"} {memMsg.text}
                    </div>
                  )}

                  {memListLoading ? (
                    <div style={{ padding: "24px 0", textAlign: "center", color: "#64748b", fontSize: 13 }}>Loading…</div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 380, overflowY: "auto", scrollbarWidth: "thin" }}>
                      {memories.map(mem => (
                        <div key={mem.id} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: "12px 14px" }}>
                          {editingMemId === mem.id ? (
                            <div>
                              <textarea value={editingMemText} onChange={e => setEditingMemText(e.target.value)} rows={2}
                                style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit", marginBottom: 8 }}
                              />
                              <div style={{ display: "flex", gap: 8 }}>
                                <button onClick={() => handleUpdateMem(mem.id)} style={{ padding: "6px 14px", background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", border: "none", borderRadius: 7, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Save</button>
                                <button onClick={() => setEditingMemId(null)} style={{ padding: "6px 12px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 7, color: "#94a3b8", fontSize: 12, cursor: "pointer" }}>Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                              <span style={{ fontSize: 14, marginTop: 1 }}>💡</span>
                              <div style={{ flex: 1, fontSize: 13, color: "#cbd5e1", lineHeight: "1.6" }}>{mem.memory}</div>
                              <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                                <button onClick={() => { setEditingMemId(mem.id); setEditingMemText(mem.memory); }}
                                  style={{ background: "none", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, color: "#94a3b8", fontSize: 11, padding: "4px 9px", cursor: "pointer" }}
                                  onMouseEnter={e => (e.currentTarget.style.color = "#f1f5f9")}
                                  onMouseLeave={e => (e.currentTarget.style.color = "#94a3b8")}
                                >Edit</button>
                                <button onClick={() => handleDeleteMem(mem.id)}
                                  style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: 6, color: "#f87171", fontSize: 11, padding: "4px 9px", cursor: "pointer" }}
                                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(239,68,68,0.15)")}
                                  onMouseLeave={e => (e.currentTarget.style.background = "rgba(239,68,68,0.07)")}
                                >Delete</button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
