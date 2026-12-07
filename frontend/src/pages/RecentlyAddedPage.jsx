import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Plus } from 'lucide-react';
import { notesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import NoteCard from '../components/notes/NoteCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function RecentlyAddedPage() {
  const { showToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRecent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notesApi.list({ sort: 'created_desc', recent: 'true' });
      setNotes(res.notes || []);
    } catch (err) {
      showToast(err.message || 'Could not load recent notes', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  const handleToggle = async (note, field) => {
    try {
      await notesApi.toggle(note.id, field);
      loadRecent();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (note) => {
    try {
      await notesApi.delete(note.id);
      showToast('Note moved to Trash.');
      loadRecent();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Recently Added
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Notes created within the last 14 days, ordered newest first.
          </p>
        </div>
        <Link to="/notes/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          New Note
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading recent notes..." />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No recently added notes"
          description="Create a new study note to see it highlighted here."
          action={
            <Link to="/notes/new" className="btn-primary">
              Create Note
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
