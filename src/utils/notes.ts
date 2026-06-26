import { LeadNote } from '../types';

const NOTES_KEY = 'chnleads_notes';

export function getNotes(): LeadNote[] {
  const notes = localStorage.getItem(NOTES_KEY);
  return notes ? JSON.parse(notes) : [];
}

export function saveNotes(notes: LeadNote[]): void {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

export function createNote(note: Omit<LeadNote, 'id' | 'createdAt'>): LeadNote {
  const notes = getNotes();
  const newNote: LeadNote = {
    ...note,
    id: `note-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  notes.unshift(newNote); // Add to top
  saveNotes(notes);
  return newNote;
}

export function getLeadNotes(leadId: string): LeadNote[] {
  const notes = getNotes();
  return notes.filter(n => n.leadId === leadId);
}

export function deleteNote(noteId: string): void {
  const notes = getNotes();
  saveNotes(notes.filter(n => n.id !== noteId));
}
