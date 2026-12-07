import { useCallback, useEffect, useState } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import { notesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import NoteCard from '../components/notes/NoteCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function TrashPage() {
  const { showToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTrash = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notesApi.list({ trashed: 'true' });
      setNotes(res.notes || []);
    } catch (err) {
      showToast(err.message || 'Could not load Trash', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTrash();
  }, [loadTrash]);

  const handleRestore = async (note) => {
    try {
      await notesApi.restore(note.id);
      showToast(`"${note.title}" restored!`);
      loadTrash();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteForever = async (note) => {
    if (!window.confirm(`Permanently delete "${note.title}"? This cannot be undone.`)) return;
    try {
      await notesApi.delete(note.id, true);
      showToast('Note permanently deleted.');
      loadTrash();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleEmptyTrash = async () => {
    if (!window.confirm('Permanently delete all notes in Trash? This cannot be undone.')) return;
    try {
      await notesApi.emptyTrash();
      showToast('Trash emptied.');
      loadTrash();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Trash
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Restore accidentally deleted notes or remove them permanently.
          </p>
        </div>

        {notes.length > 0 && (
          <button
            onClick={handleEmptyTrash}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300"
          >
            <AlertTriangle className="h-4 w-4" />
            Empty Trash
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Checking Trash..." />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={Trash2}
          title="Trash is empty"
          description="Deleted notes appear here so you can recover them anytime."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              trashMode
              onRestore={handleRestore}
              onDelete={handleDeleteForever}
            />
          ))}
        </div>
      )}
    </div>
  );
}
