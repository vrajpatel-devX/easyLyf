"use client";

import { CSSProperties } from "react";
import { Note } from "./types";
import NoteCard from "./NoteCard";

interface NotesGridProps {
  notes: Note[];
  onEdit: (note: Note) => void;
  onDelete: (id: number) => void;
}

export default function NotesGrid({ notes, onEdit, onDelete }: NotesGridProps) {
  const styles: { [key: string]: CSSProperties } = {
    wrapper: {
      background: "rgba(255, 255, 255, 0.01)",
      backdropFilter: "blur(20px)",
      border: "1px solid rgba(255, 255, 255, 0.05)",
      borderRadius: "28px",
      padding: "24px",
      height: "592px", // 2 rows of 260px + 20px gap + 48px padding + 4px buffer
      overflowY: "auto",
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "20px",
      alignContent: "start",
    },
  };

  return (
    <div style={styles.wrapper} className="custom-scrollbar notes-grid-wrapper">
      <div style={styles.grid} className="notes-grid">
        {notes.map(note => (
          <NoteCard
            key={note.id}
            note={note}
            onEdit={() => onEdit(note)}
            onDelete={() => onDelete(note.id)}
          />
        ))}
      </div>
    </div>
  );
}
