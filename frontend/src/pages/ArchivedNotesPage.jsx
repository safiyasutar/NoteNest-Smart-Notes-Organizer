import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive } from 'lucide-react';
import { notesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import NoteCard from '../components/notes/NoteCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function ArchivedNotesPage() {
  const { showToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadArchived = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notesApi.list({ archived: 'true' });
      setNotes(res.notes || []);
    } catch (err) {
      showToast(err.message || 'Could not load archived notes', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadArchived();
  }, [loadArchived]);

  const handleToggle = async (note, field) => {
    try {
      await notesApi.toggle(note.id, field);
      if (field === 'archived') showToast('Note restored to All Notes.');
      loadArchived();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (note) => {
    try {
      await notesApi.delete(note.id);
      showToast('Note moved to Trash.');
      loadArchived();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Archived Notes
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Completed semester notes kept safely out of your main workspace. Click Archive again to restore.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading archived notes..." />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={Archive}
          title="No archived notes"
          description="Archive notes from past courses to keep your active dashboard tidy while preserving them forever."
          action={
            <Link to="/notes" className="btn-secondary">
              Go to All Notes
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onToggleFavorite={(n) => handleToggle(n, 'favorite')}
              onTogglePin={(n) => handleToggle(n, 'pinned')}
              onToggleArchive={(n) => handleToggle(n, 'archived')}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
