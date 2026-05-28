"use client";

import { useState, useEffect, useCallback } from "react";
import CalendarSidebar from "./CalendarSidebar";
import CalendarMain from "./CalendarMain";
import CalendarModals from "./CalendarModals";
import CalendarCategoryModal from "./CalendarCategoryModal";

import "./calendar-mobile.css";

const API_BASE = "http://localhost:8000";

export interface CalendarEvent {
  id: number;
  title: string;
  description: string | null;
  location: string | null;
  start_time: string;
  end_time: string;
  category?: {
    id: number;
    name: string;
    color: string;
  };
  priority: string;
}

export interface Category {
  id: number;
  name: string;
  color: string;
  count: number;
}

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"Month" | "Week" | "Day">("Month");
  const [showModal, setShowModal] = useState(false);
  const [showDayEventsModal, setShowDayEventsModal] = useState(false);
  const [selectedDayEvents, setSelectedDayEvents] = useState<CalendarEvent[]>([]);
  const [selectedDateLabel, setSelectedDateLabel] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">("all");
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    location: "",
    start_time: "",
    end_time: "",
    priority: "Medium",
    category_id: undefined as number | undefined,
  });

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/calendar/events`);
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (err) {
      console.error("Failed to fetch events:", err);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/categories/with-counts?module=calendar`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
        return data;
      }
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  }, []);

  useEffect(() => {
    const ensureCasualCategory = async (currentCats: Category[]) => {
      if (currentCats.length === 0) {
        try {
          await fetch(`${API_BASE}/api/categories/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: "Casual", color: "#3b82f6", module: "calendar" })
          });
          fetchCategories();
        } catch (err) {
          console.error("Failed to ensure Casual category:", err);
        }
      }
    };

    fetchEvents();
    fetchCategories().then((cats: any) => {
      if (cats) ensureCasualCategory(cats);
    });

    // Auto-refresh every 5 seconds to catch AI changes
    const interval = setInterval(() => {
      fetchEvents();
      fetchCategories();
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchEvents, fetchCategories]);

  const handlePrevMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };

  const handleNextMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + 1);
    setCurrentDate(d);
  };

  const [hiddenCategoryIds, setHiddenCategoryIds] = useState<number[]>([]);

  const toggleCategoryVisibility = (categoryId: number | 'all') => {
    if (categoryId === 'all') {
      setHiddenCategoryIds(prev => {
        if (prev.length > 0) {
          return [];
        } else {
          return categories.map(c => c.id);
        }
      });
    } else {
      setHiddenCategoryIds(prev =>
        prev.includes(categoryId)
          ? prev.filter(id => id !== categoryId)
          : [...prev, categoryId]
      );
    }
  };

  const visibleEvents = events.filter(event => {
    const casualCat = categories.find(c => c.name.toLowerCase() === "casual");
    const isCasualHidden = casualCat ? hiddenCategoryIds.includes(casualCat.id) : false;

    // If it has a category, check if that category is hidden
    if (event.category) {
      return !hiddenCategoryIds.includes(event.category.id);
    }

    // If it has NO category, treat it as "Casual" and check if Casual is hidden
    return !isCasualHidden;
  });

  const handleDayClick = (day: number) => {
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = clickedDate.toISOString().split("T")[0];

    // Filter events for this day, only visible ones
    const dayEvents = visibleEvents.filter(event => {
      const d = new Date(event.start_time);
      return d.getDate() === day && d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear();
    });

    setSelectedDayEvents(dayEvents);
    setSelectedDateLabel(clickedDate.toLocaleDateString('default', { day: 'numeric', month: 'long', year: 'numeric' }));
    setShowDayEventsModal(true);

    setNewEvent({
      title: "",
      description: "",
      location: "",
      start_time: `${dateStr}T09:00`,
      end_time: `${dateStr}T10:00`,
      priority: "Medium",
      category_id: categories.length > 0 ? categories[0].id : undefined
    });
  };

  const handleDeleteEvent = async (eventId: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/calendar/events/${eventId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setSelectedDayEvents(prev => prev.filter(e => e.id !== eventId));
        setTimeout(() => {
          fetchEvents();
          fetchCategories();
        }, 500);
      }
    } catch (err) {
      console.error("Failed to delete event:", err);
    }
  };

  const augmentedCategories = categories.map(cat => {
    if (cat.name.toLowerCase() === "casual") {
      // Only count unassigned events that are NOT already in the database with this category ID
      const unassignedCount = events.filter(e => !e.category).length;
      return { ...cat, count: cat.count + unassignedCount };
    }
    return cat;
  });

  return (
    <div className="calendar-page flex h-full w-full bg-[#050507] text-[#f1f5f9] overflow-hidden font-sans selection:bg-blue-500/30">
      <CalendarSidebar
        categories={augmentedCategories}
        hiddenCategoryIds={hiddenCategoryIds}
        onToggleVisibility={toggleCategoryVisibility}
      />

      <CalendarMain
        currentDate={currentDate}
        events={visibleEvents}
        view={view}
        setView={setView}
        handlePrevMonth={handlePrevMonth}
        handleNextMonth={handleNextMonth}
        handleDayClick={handleDayClick}
        setShowModal={(show) => {
          if (show) {
            const dateStr = new Date().toISOString().split("T")[0];
            setNewEvent({
              title: "",
              description: "",
              location: "",
              start_time: `${dateStr}T09:00`,
              end_time: `${dateStr}T10:00`,
              priority: "Medium",
              category_id: categories.length > 0 ? categories[0].id : undefined
            });
          }
          setShowModal(show);
        }}
        categories={augmentedCategories}
        hiddenCategoryIds={hiddenCategoryIds}
        onToggleVisibility={toggleCategoryVisibility}
      />

      <CalendarModals
        API_BASE={API_BASE}
        showModal={showModal}
        setShowModal={setShowModal}
        showDayEventsModal={showDayEventsModal}
        setShowDayEventsModal={setShowDayEventsModal}
        selectedDayEvents={selectedDayEvents}
        setSelectedDayEvents={setSelectedDayEvents}
        selectedDateLabel={selectedDateLabel}
        categories={categories}
        fetchEvents={fetchEvents}
        fetchCategories={fetchCategories}
        refreshCategoriesFn={null}
        newEvent={newEvent}
        setNewEvent={setNewEvent}
        handleDeleteEvent={handleDeleteEvent}
        onEditCategories={() => setIsCategoryModalOpen(true)}
      />

      <CalendarCategoryModal 
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        onRefresh={fetchCategories}
        API_BASE={API_BASE}
      />
    </div>
  );
}
