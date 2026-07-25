"use client";

import { useEffect, useRef } from "react";
import { apiFetch } from "@/lib/api";

const POLL_INTERVAL_MS = 20000;
const SHOWN_IDS_KEY = "easylyf_shown_reminder_notifications";

interface ReminderLite {
  id: number;
  title: string;
  description: string | null;
  reminder_time: string;
  status: string;
}

function loadShownIds(): Set<number> {
  try {
    const raw = localStorage.getItem(SHOWN_IDS_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveShownIds(ids: Set<number>) {
  try {
    localStorage.setItem(SHOWN_IDS_KEY, JSON.stringify(Array.from(ids)));
  } catch {}
}

/**
 * Polls for due reminders and fires a native desktop notification for each one,
 * independent of whether the WhatsApp message succeeded.
 */
export function useReminderNotifications() {
  const shownIds = useRef<Set<number>>(loadShownIds());

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;

    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    const checkDueReminders = async () => {
      if (Notification.permission !== "granted") return;
      if (!localStorage.getItem("token")) return;

      try {
        const res = await apiFetch("/api/reminders/?status=pending");
        if (!res.ok) return;
        const reminders: ReminderLite[] = await res.json();
        const now = Date.now();

        for (const reminder of reminders) {
          if (shownIds.current.has(reminder.id)) continue;
          const dueAt = new Date(reminder.reminder_time).getTime();
          if (dueAt > now) continue;

          new Notification(reminder.title, {
            body: reminder.description || "Time for your reminder!",
          });

          shownIds.current.add(reminder.id);
        }
        saveShownIds(shownIds.current);
      } catch {
        // network hiccup — try again on the next tick
      }
    };

    checkDueReminders();
    const interval = setInterval(checkDueReminders, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);
}
