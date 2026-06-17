import React from "react";

interface VoiceRecordingOverlayProps {
  isRecording: boolean;
  recordingDuration: number;
  onCancel: () => void;
  onDone: () => void;
}

export default function VoiceRecordingOverlay({
  isRecording,
  recordingDuration,
  onCancel,
  onDone,
}: VoiceRecordingOverlayProps) {
  if (!isRecording) return null;

  return (
    <div
      className="voice-recording-overlay"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(10, 10, 12, 0.85)",
        backdropFilter: "blur(12px)",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "24px",
      }}
    >
      <div
        className="recording-wave-container"
        style={{ display: "flex", alignItems: "center", gap: "8px", height: "80px" }}
      >
        <span
          className="wave-bar"
          style={{
            width: "4px",
            height: "30px",
            backgroundColor: "#a5b4fc",
            borderRadius: "2px",
            animation: "bounceWave 1.2s infinite alternate",
          }}
        ></span>
        <span
          className="wave-bar"
          style={{
            width: "4px",
            height: "60px",
            backgroundColor: "#818cf8",
            borderRadius: "2px",
            animation: "bounceWave 1.2s infinite alternate 0.15s",
          }}
        ></span>
        <span
          className="wave-bar"
          style={{
            width: "4px",
            height: "80px",
            backgroundColor: "#6366f1",
            borderRadius: "2px",
            animation: "bounceWave 1.2s infinite alternate 0.3s",
          }}
        ></span>
        <span
          className="wave-bar"
          style={{
            width: "4px",
            height: "50px",
            backgroundColor: "#818cf8",
            borderRadius: "2px",
            animation: "bounceWave 1.2s infinite alternate 0.45s",
          }}
        ></span>
        <span
          className="wave-bar"
          style={{
            width: "4px",
            height: "20px",
            backgroundColor: "#a5b4fc",
            borderRadius: "2px",
            animation: "bounceWave 1.2s infinite alternate 0.6s",
          }}
        ></span>
      </div>
      <div style={{ textAlign: "center" }}>
        <h3 style={{ margin: 0, color: "#ffffff", fontSize: "20px", fontWeight: 600 }}>
          Listening...
        </h3>
        <p style={{ margin: "8px 0 0", color: "#9ca3af", fontSize: "14px" }}>
          {Math.floor(recordingDuration / 60)
            .toString()
            .padStart(2, "0")}
          :{(recordingDuration % 60).toString().padStart(2, "0")} / 00:30
        </p>
      </div>
      <div style={{ display: "flex", gap: "16px" }}>
        <button
          onClick={onCancel}
          style={{
            padding: "10px 24px",
            borderRadius: "20px",
            backgroundColor: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            color: "#d1d5db",
            fontWeight: 500,
            cursor: "pointer",
            transition: "background 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)")}
        >
          Cancel
        </button>
        <button
          onClick={onDone}
          style={{
            padding: "10px 28px",
            borderRadius: "20px",
            backgroundColor: "#a5b4fc",
            border: "none",
            color: "#1e1e24",
            fontWeight: 600,
            cursor: "pointer",
            transition: "transform 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          Done
        </button>
      </div>
    </div>
  );
}
