export interface Category {
  id: number;
  name: string;
  color: string;
  module: string;
  count?: number;
}

export interface ChecklistItem {
  text: string;
  done: boolean;
}

export interface Note {
  id: number;
  title?: string;
  content?: string;
  tags: string[]; // We'll store category names in tags for backward compatibility or simple use
  pinned: boolean;
  color: string;
  type: 'text' | 'checklist';
  created_at: string;
  updated_at: string;
}
