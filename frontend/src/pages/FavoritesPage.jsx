import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Plus } from 'lucide-react';
import { notesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import NoteCard from '../components/notes/NoteCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function FavoritesPage() {
  const { showToast } = useToast();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notesApi.list({ favorite: 'true', archived: 'all' });
      setNotes(res.notes || []);
    } catch (err) {
      showToast(err.message || 'Could not load favorites', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const handleToggle = async (note, field) => {
    try {
      await notesApi.toggle(note.id, field);
      loadFavorites();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (note) => {
    try {
      await notesApi.delete(note.id);
      showToast('Note moved to Trash.');
      loadFavorites();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Favorite Notes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Your starred summaries, cheat sheets, and high-priority exam guides.
          </p>
        </div>
        <Link to="/notes/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          New Note
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your favorite notes..." />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No favorite notes yet"
          description="Click the star icon on any note to save it here for instant access before exams."
          action={
            <Link to="/notes" className="btn-primary">
              Browse All Notes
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
