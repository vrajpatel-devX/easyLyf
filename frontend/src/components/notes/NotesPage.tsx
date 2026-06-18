"use client";

import { apiFetch } from "@/lib/api";
import { useState, useEffect, CSSProperties } from "react";
import NotesHeader from "./NotesHeader";
import NotesStats from "./NotesStats";
import NotesGrid from "./NotesGrid";
import NotesSidebar from "./NotesSidebar";
import NoteModal from "./NoteModal";
import CategoryModal from "./CategoryModal";
import { Note, Category } from "./types";
import "./notes-mobile.css";

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [hiddenCategories, setHiddenCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const fetchNotes = async () => {
    try {
      const response = await apiFetch("http://127.0.0.1:8000/api/notes/");
      if (response.ok) {
        const data = await response.json();
        setNotes(data);
      }
    } catch (error) {
      console.error("Error fetching notes:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await apiFetch("http://127.0.0.1:8000/api/categories/?module=notes");
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    fetchNotes();
    fetchCategories();
  }, []);

  const handleSaveNote = async (noteData: any) => {
    try {
      const url = editingNote
        ? `http://127.0.0.1:8000/api/notes/${editingNote.id}`
        : "http://127.0.0.1:8000/api/notes/";

      const method = editingNote ? "PUT" : "POST";

      const response = await apiFetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...noteData,
          type: "text",
          pinned: editingNote ? editingNote.pinned : false
        })
      });

      if (response.ok) {
        setIsModalOpen(false);
        setEditingNote(null);
        fetchNotes();
      }
    } catch (error) {
      console.error("Error saving note:", error);
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (!confirm("Are you sure you want to delete this note?")) return;
    try {
      const response = await apiFetch(`http://127.0.0.1:8000/api/notes/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        fetchNotes();
      }
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  const toggleCategoryVisibility = (categoryName: string) => {
    if (categoryName === "All") {
      if (hiddenCategories.length > 0) {
        setHiddenCategories([]);
      } else {
        setHiddenCategories(categories.map(c => c.name));
      }
      return;
    }
    setHiddenCategories(prev =>
      prev.includes(categoryName)
        ? prev.filter(c => c !== categoryName)
        : [...prev, categoryName]
    );
  };

  const finalFilteredNotes = notes.filter(note => {
    const isHidden = note.tags?.some(tag => hiddenCategories.includes(tag));
    if (isHidden) return false;

    const matchesCategory = selectedCategory === "All" || note.tags?.includes(selectedCategory);

    return matchesCategory;
  });

  const categoriesWithCounts = [
    { name: "All", count: notes.length, color: "var(--accent-blue)" },
    ...categories.map(cat => ({
      ...cat,
      count: notes.filter(n => n.tags?.includes(cat.name)).length
    }))
  ];

  const styles: { [key: string]: CSSProperties } = {
    page: {
      padding: "32px",
      height: "100%",
      flex: 1,
      overflow: "hidden",
      background: "#000000",
      display: "flex",
      flexDirection: "column",
    },
    container: {
      width: "100%",
      margin: "0 auto",
      display: "flex",
      flexDirection: "column",
      height: "100%",
      overflow: "hidden",
    },
    layout: {
      display: "grid",
      gridTemplateColumns: "300px 1fr",
      gridTemplateRows: "auto 1fr",
      gridTemplateAreas: `
        "sidebar stats"
        "sidebar grid"
      `,
      gap: "0 32px",
      flex: 1,
      overflow: "hidden",
    },
  };

  return (
    <div style={styles.page} className="notes-page">
      <div style={styles.container} className="notes-container">
        <NotesHeader
          onNewNote={() => { setEditingNote(null); setIsModalOpen(true); }}
        />

        <div style={styles.layout} className="notes-layout">
          <div style={{ gridArea: "sidebar", overflow: "hidden", display: "flex", flexDirection: "column" }} className="notes-sidebar-container">
            <NotesSidebar
              categories={categoriesWithCounts}
              onAddCategory={() => setIsCategoryModalOpen(true)}
              hiddenCategories={hiddenCategories}
              onToggleVisibility={toggleCategoryVisibility}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>

          <div style={{ gridArea: "stats" }} className="notes-stats-container">
            <NotesStats notesCount={notes.length} />
          </div>

          <div style={{ gridArea: "grid", overflow: "hidden", display: "flex", flexDirection: "column" }} className="notes-grid-container">
            {loading ? (
              <div style={{ color: "var(--text-secondary)", textAlign: "center", padding: "40px" }}>Loading notes...</div>
            ) : (
              <NotesGrid notes={finalFilteredNotes} onEdit={(n) => { setEditingNote(n); setIsModalOpen(true); }} onDelete={handleDeleteNote} />
            )}
          </div>
        </div>
      </div>

      <NoteModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingNote(null); }}
        onSave={handleSaveNote}
        categories={categories}
        onEditCategories={() => setIsCategoryModalOpen(true)}
        initialNote={editingNote}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        onRefresh={fetchCategories}
      />
    </div>
  );
}
