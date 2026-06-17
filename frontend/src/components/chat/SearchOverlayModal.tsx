import React from "react";

interface SearchOverlayModalProps {
  isOpen: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: any[];
  onSearch: () => void;
  onClose: () => void;
  onSelectSession: (sessionId: string) => void;
}

export default function SearchOverlayModal({
  isOpen,
  searchQuery,
  setSearchQuery,
  searchResults,
  onSearch,
  onClose,
  onSelectSession,
}: SearchOverlayModalProps) {
  if (!isOpen) return null;

  return (
    <div
      style={{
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
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div
        style={{
          width: 550,
          maxHeight: "80vh",
          backgroundColor: "#1e1e24",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: 16,
          padding: 24,
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <h3 style={{ margin: 0, color: "#fff", fontSize: 18 }}>Search Messages</h3>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "#6b7280",
              cursor: "pointer",
              fontSize: 14,
            }}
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
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
            style={{
              flex: 1,
              padding: "10px 14px",
              borderRadius: 8,
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#fff",
              outline: "none",
            }}
          />
          <button
            onClick={onSearch}
            style={{
              padding: "10px 16px",
              borderRadius: 8,
              backgroundColor: "#a5b4fc",
              color: "#1e1e24",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
            }}
          >
            Search
          </button>
        </div>
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {searchResults.length === 0 ? (
            <div style={{ color: "#6b7280", textAlign: "center", padding: "20px 0" }}>
              No results found.
            </div>
          ) : (
            searchResults.map((res, i) => (
              <div
                key={i}
                onClick={() => {
                  onSelectSession(res.session_id);
                  onClose();
                }}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  backgroundColor: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid rgba(255, 255, 255, 0.05)",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.02)")}
              >
                <div style={{ fontSize: 12, color: "#a5b4fc", marginBottom: 4 }}>
                  {res.session_title}
                </div>
                <div style={{ fontSize: 13, color: "#fff" }}>{res.content}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
