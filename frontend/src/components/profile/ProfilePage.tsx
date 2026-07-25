"use client";

import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";

interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

interface Memory {
  id: string;
  memory: string;
  created_at?: string;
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
  const [editPhone, setEditPhone] = useState("");
  const [showPwSection, setShowPwSection] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Memory state
  const [memEnabled, setMemEnabled] = useState(true);
  const [memoryText, setMemoryText] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryUpdatedAt, setSummaryUpdatedAt] = useState<string | null>(null);
  const [memMsg, setMemMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [isSavingMem, setIsSavingMem] = useState(false);

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    const res = await apiFetch("/auth/me");
    if (res.ok) {
      const d = await res.json();
      setProfile(d); setEditName(d.name); setEditEmail(d.email); setEditPhone(d.phone || "");
    }
  };

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const res = await apiFetch("/auth/memory-summary");
      if (res.ok) {
        const d = await res.json();
        setMemoryText(d.memory_text || "");
        setSummaryUpdatedAt(d.updated_at || "just now");
      }
    } catch {}
    finally { setSummaryLoading(false); }
  }, []);



  useEffect(() => {
    if (section === "memory") {
      fetchSummary();
    }
  }, [section, fetchSummary]);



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
    if (editPhone !== profile?.phone) {
      if (!/^\+?[1-9]\d{7,14}$/.test(editPhone.trim())) {
        flash("err", "Enter a valid phone number with country code, e.g. +919876543210");
        setIsSaving(false);
        return;
      }
      payload.phone = editPhone.trim();
    }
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
      setProfile(d); setEditName(d.name); setEditEmail(d.email); setEditPhone(d.phone || "");
      setCurrentPw(""); setNewPw(""); setConfirmPw(""); setShowPwSection(false);
      flash("ok", "Saved successfully!");
    } else {
      const e = await res.json(); flash("err", e.detail || "Failed to save");
    }
    setIsSaving(false);
  };

  const handleSaveMemory = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSavingMem) return;
    setIsSavingMem(true);
    const res = await apiFetch("/auth/memory-summary", { method: "PUT", body: JSON.stringify({ text: memoryText }) });
    if (res.ok) {
      flashMem("ok", "Memory saved!");
      fetchSummary();
    } else {
      flashMem("err", "Failed to save memory");
    }
    setIsSavingMem(false);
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

              {[{ label: "Full Name", value: editName, onChange: setEditName, type: "text" }, { label: "Email Address", value: editEmail, onChange: setEditEmail, type: "email" }, { label: "Phone Number", value: editPhone, onChange: setEditPhone, type: "tel" }].map(field => (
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
            <div style={{ display: "flex", flexDirection: "column", height: "100%", maxHeight: "calc(100vh - 80px)", position: "relative" }}>
              
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div>
                  <h1 style={{ fontSize: 20, fontWeight: 600, color: "#f1f5f9", display: "inline-block", marginRight: 12 }}>Memory summary</h1>
                  {summaryUpdatedAt && !summaryLoading && (
                    <span style={{ fontSize: 13, color: "#64748b" }}>Updated {summaryUpdatedAt}</span>
                  )}
                </div>
                <button onClick={fetchSummary} title="Refresh summary" style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 18 }}>
                  ↻
                </button>
              </div>

              {/* Scrollable Content */}
              <div style={{ flex: 1, overflowY: "auto", paddingRight: 8, paddingBottom: 80, scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>
                {summaryLoading ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#64748b", fontSize: 13 }}>
                    <div style={{ width: 14, height: 14, border: "2px solid rgba(59,130,246,0.3)", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                    Loading memory...
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: 16 }}>
                    <p style={{ color: "#94a3b8", fontSize: 14 }}>This is your continuous memory. It updates automatically when you chat, or you can edit it manually here.</p>
                    <textarea
                      value={memoryText}
                      onChange={e => setMemoryText(e.target.value)}
                      style={{
                        flex: 1, minHeight: 300, width: "100%", padding: 16,
                        background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: 12, color: "#cbd5e1", fontSize: 15, lineHeight: 1.6,
                        resize: "none", outline: "none"
                      }}
                      placeholder="No memory stored yet. Start chatting to build memory!"
                    />
                  </div>
                )}
              </div>

              {/* Bottom Fixed Input */}
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "rgba(15,23,42,0.9)", backdropFilter: "blur(8px)", paddingTop: 16 }}>
                {memMsg && (
                  <div style={{ padding: "6px 12px", borderRadius: 8, fontSize: 12, marginBottom: 8, background: memMsg.type === "ok" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", color: memMsg.type === "ok" ? "#4ade80" : "#f87171" }}>
                    {memMsg.type === "ok" ? "✓" : "✕"} {memMsg.text}
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button onClick={handleSaveMemory} disabled={isSavingMem} style={{ padding: "10px 24px", background: "#f87171", border: "none", borderRadius: 8, color: "#fff", fontSize: 14, fontWeight: 600, cursor: isSavingMem ? "not-allowed" : "pointer", opacity: isSavingMem ? 0.7 : 1 }}>
                    {isSavingMem ? "Saving..." : "Save Memory"}
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
