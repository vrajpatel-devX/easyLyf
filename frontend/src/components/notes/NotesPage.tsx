"use client";

import { apiFetch } from "@/lib/api";
import { useState, useCallback, CSSProperties } from "react";
import { useCachedFetch } from "@/lib/useCachedFetch";
import NotesHeader from "./NotesHeader";
import NotesStats from "./NotesStats";
import NotesGrid from "./NotesGrid";
import NotesSidebar from "./NotesSidebar";
import NoteModal from "./NoteModal";
import CategoryModal from "./CategoryModal";
import { Note, Category } from "./types";
import "./notes-mobile.css";

export default function NotesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [hiddenCategories, setHiddenCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const fetchNotesRaw = useCallback(async (): Promise<Note[]> => {
    const response = await apiFetch("http://127.0.0.1:8000/api/notes/");
    if (!response.ok) throw new Error("Failed to fetch notes");
    return response.json();
  }, []);

  const fetchCategoriesRaw = useCallback(async (): Promise<Category[]> => {
    const response = await apiFetch("http://127.0.0.1:8000/api/categories/?module=notes");
    if (!response.ok) throw new Error("Failed to fetch categories");
    return response.json();
  }, []);

  const { data: notes = [], isLoading: loading, revalidate: fetchNotes } = useCachedFetch<Note[]>("notes", fetchNotesRaw);
  const { data: categories = [], revalidate: fetchCategories } = useCachedFetch<Category[]>("notes-categories", fetchCategoriesRaw);

  const handleSaveNote = (noteData: any) => {
    const url = editingNote
      ? `http://127.0.0.1:8000/api/notes/${editingNote.id}`
      : "http://127.0.0.1:8000/api/notes/";

    const method = editingNote ? "PUT" : "POST";
    const payload = {
      ...noteData,
      type: "text",
      pinned: editingNote ? editingNote.pinned : false
    };

    setIsModalOpen(false);
    setEditingNote(null);

    apiFetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then((response) => {
        if (!response.ok) throw new Error("Failed to save note");
        fetchNotes();
      })
      .catch((error) => {
        console.error("Error saving note:", error);
        window.alert("Failed to save note. Please try again.");
      });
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

  const uniqueCategories = Array.from(new Map(categories.map(c => [c.name, c])).values());

  const categoriesWithCounts = [
    { name: "All", count: notes.length, color: "var(--accent-blue)" },
    ...uniqueCategories.map(cat => ({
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
