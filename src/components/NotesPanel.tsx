import { useState } from 'react';
import { LeadNote, User } from '../types';
import { createNote, deleteNote } from '../utils/notes';

interface NotesPanelProps {
  leadId: string;
  notes: LeadNote[];
  user: User;
  onNoteAdded: () => void;
}

export default function NotesPanel({ leadId, notes, user, onNoteAdded }: NotesPanelProps) {
  const [newNote, setNewNote] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    createNote({
      leadId,
      userId: user.id,
      userName: user.name,
      content: newNote.trim(),
      isInternal,
    });

    setNewNote('');
    setIsInternal(false);
    onNoteAdded();
  };

  const handleDeleteNote = (noteId: string) => {
    if (confirm('Delete this note?')) {
      deleteNote(noteId);
      onNoteAdded();
    }
  };

  return (
    <div className="card-elevated p-4">
      <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
        <span className="text-xl">📝</span>
        Notes & Comments
      </h3>

      {/* Add Note Form */}
      <form onSubmit={handleAddNote} className="mb-6">
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Add a note..."
          rows={3}
          className="w-full px-3 py-2 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all resize-none"
        />
        <div className="flex items-center justify-between mt-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isInternal}
              onChange={(e) => setIsInternal(e.target.checked)}
              className="w-4 h-4 rounded border-border text-brand focus:ring-brand"
            />
            <span className="text-muted">Internal note (not visible to clients)</span>
          </label>
          <button
            type="submit"
            disabled={!newNote.trim()}
            className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold"
          >
            Add Note
          </button>
        </div>
      </form>

      {/* Notes List */}
      <div className="space-y-3 max-h-96 overflow-auto">
        {notes.length === 0 ? (
          <div className="text-center py-8 text-muted">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">📝</span>
            </div>
            <p className="text-sm">No notes yet</p>
            <p className="text-xs mt-1">Add the first note above</p>
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className={`p-3 rounded-lg border ${
                note.isInternal 
                  ? 'bg-amber-50 border-amber-200' 
                  : 'bg-surface-elevated border-border'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-brand-subtle rounded-full flex items-center justify-center">
                    <span className="text-brand-dark font-bold text-xs">
                      {note.userName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text">{note.userName}</p>
                    <p className="text-xs text-muted">
                      {new Date(note.createdAt).toLocaleString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                {note.isInternal && (
                  <span className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded font-medium">
                    🔒 Internal
                  </span>
                )}
                {user.role === 'admin' && (
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    className="p-1 text-muted hover:text-danger transition-colors"
                    title="Delete note"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
              <p className="text-sm text-text whitespace-pre-wrap">{note.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
