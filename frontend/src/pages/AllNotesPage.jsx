import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Upload,
  Star,
  Pin,
  Download,
  FileText,
  SlidersHorizontal
} from 'lucide-react';
import { notesApi, subjectsApi, tagsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import NoteCard from '../components/notes/NoteCard';
import UploadNotesModal from '../components/notes/UploadNotesModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { downloadExportBundle } from '../utils/pdfExport';

export default function AllNotesPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [subjectId, setSubjectId] = useState(searchParams.get('subjectId') || '');
  const [selectedTag, setSelectedTag] = useState(searchParams.get('tag') || '');
  const [onlyFavorite, setOnlyFavorite] = useState(searchParams.get('favorite') === 'true');
  const [onlyPinned, setOnlyPinned] = useState(searchParams.get('pinned') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'updated_desc');

  useEffect(() => {
    const q = searchParams.get('search') || '';
    setSearch(q);
  }, [searchParams]);

  const loadMeta = useCallback(async () => {
    try {
      const [subjRes, tagRes] = await Promise.all([subjectsApi.list(), tagsApi.list()]);
      setSubjects(subjRes.subjects || []);
      setTags(tagRes.tags || []);
    } catch {
      // Ignore
    }
  }, []);

  const loadNotes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notesApi.list({
        search,
        subjectId,
        tag: selectedTag,
        favorite: onlyFavorite ? 'true' : '',
        pinned: onlyPinned ? 'true' : '',
        archived: 'false',
        trashed: 'false',
        sort
      });
      setNotes(res.notes || []);
    } catch (err) {
      showToast(err.message || 'Could not fetch notes', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, subjectId, selectedTag, onlyFavorite, onlyPinned, sort, showToast]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadNotes();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadNotes]);

  const handleToggle = async (note, field) => {
    try {
      await notesApi.toggle(note.id, field);
      loadNotes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (note) => {
    try {
      await notesApi.delete(note.id);
      showToast('Note moved to Trash.');
      loadNotes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleExportAll = async () => {
    try {
      const data = await notesApi.exportAll();
      downloadExportBundle(data, 'markdown');
      showToast('Exported all notes as Markdown!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const clearFilters = () => {
    setSearch('');
    setSubjectId('');
    setSelectedTag('');
    setOnlyFavorite(false);
    setOnlyPinned(false);
    setSort('updated_desc');
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            All Notes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Search, filter, pin, and manage your academic knowledge library.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={handleExportAll} className="btn-secondary">
            <Download className="h-4 w-4" />
            Export All
          </button>
          <button onClick={() => setUploadOpen(true)} className="btn-secondary">
            <Upload className="h-4 w-4" />
            Upload
          </button>
          <Link to="/notes/new" className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Note
          </Link>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <div className="glass-card p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, content, subject, or tag..."
              className="input-field pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="input-field"
            >
              <option value="">All Subjects</option>
              <option value="uncategorized">General / Uncategorized</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="input-field"
            >
              <option value="">All Tags</option>
              {tags.map((t) => (
                <option key={t.id} value={t.name}>
                  #{t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field">
              <option value="updated_desc">Recently Edited</option>
              <option value="created_desc">Recently Created</option>
              <option value="title_asc">Title (A–Z)</option>
              <option value="created_asc">Oldest First</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Quick Filters:
            </span>
            <button
              onClick={() => setOnlyFavorite((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                onlyFavorite
                  ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300 dark:bg-amber-950/60 dark:text-amber-200'
                  : 'bg-lavender-50 text-slate-600 hover:bg-lavender-100 dark:bg-lavender-950/40 dark:text-slate-300'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${onlyFavorite ? 'fill-amber-500 text-amber-500' : ''}`} />
              Favorites
            </button>
            <button
              onClick={() => setOnlyPinned((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                onlyPinned
                  ? 'bg-lavender-600 text-white shadow-sm'
                  : 'bg-lavender-50 text-slate-600 hover:bg-lavender-100 dark:bg-lavender-950/40 dark:text-slate-300'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
              Pinned
            </button>

            {(search || subjectId || selectedTag || onlyFavorite || onlyPinned) && (
              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-lavender-600 hover:underline dark:text-lavender-400 ml-2"
              >
                Reset filters
              </button>
            )}
          </div>

          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing {notes.length} {notes.length === 1 ? 'note' : 'notes'}
          </span>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Searching your notes..." />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching notes found"
          description="Try clearing your search filters or create a brand new note."
          action={
            <Link to="/notes/new" className="btn-primary">
              <Plus className="h-4 w-4" />
              Create New Note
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

      <UploadNotesModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        subjects={subjects}
        onUploaded={() => {
          showToast('Notes imported!');
          loadNotes();
        }}
      />
    </div>
  );
}
