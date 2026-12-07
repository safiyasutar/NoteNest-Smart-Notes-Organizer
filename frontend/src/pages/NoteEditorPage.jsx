import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Star,
  Pin,
  Archive,
  Trash2,
  FileDown,
  CheckCircle2,
  Loader2,
  Clock
} from 'lucide-react';
import { notesApi, subjectsApi, tagsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import RichTextEditor from '../components/notes/RichTextEditor';
import TagInput from '../components/notes/TagInput';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { downloadNoteAsPdf } from '../utils/pdfExport';
import { formatDate } from '../utils/formatters';

export default function NoteEditorPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { preferences } = useAuth();
  const { showToast } = useToast();

  const isEditMode = Boolean(id);
  const [noteId, setNoteId] = useState(id ? Number(id) : null);

  const [loading, setLoading] = useState(isEditMode);
  const [subjects, setSubjects] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [subjectId, setSubjectId] = useState(searchParams.get('subjectId') || '');
  const [tags, setTags] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isArchived, setIsArchived] = useState(false);
  const [timestamps, setTimestamps] = useState({ created_at: null, updated_at: null });

  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'dirty' | 'saving' | 'saved' | 'error'
  const [lastSavedTime, setLastSavedTime] = useState('');

  const dirtyRef = useRef(false);
  const loadedRef = useRef(!isEditMode);
  const latestPayloadRef = useRef(null);

  useEffect(() => {
    Promise.all([subjectsApi.list(), tagsApi.list()])
      .then(([sRes, tRes]) => {
        setSubjects(sRes.subjects || []);
        setAvailableTags(tRes.tags || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) {
      setNoteId(null);
      setTitle('');
      setContent('');
      setSubjectId(searchParams.get('subjectId') || '');
      setTags([]);
      setIsFavorite(false);
      setIsPinned(false);
      setIsArchived(false);
      setSaveStatus('idle');
      loadedRef.current = true;
      dirtyRef.current = false;
      return;
    }

    setLoading(true);
    loadedRef.current = false;
    notesApi
      .get(id)
      .then((res) => {
        const n = res.note;
        setNoteId(n.id);
        setTitle(n.title || '');
        setContent(n.content || '');
        setSubjectId(n.subject_id ? String(n.subject_id) : '');
        setTags((n.tags || []).map((t) => t.name));
        setIsFavorite(Boolean(n.is_favorite));
        setIsPinned(Boolean(n.is_pinned));
        setIsArchived(Boolean(n.is_archived));
        setTimestamps({ created_at: n.created_at, updated_at: n.updated_at });
        setSaveStatus('saved');
        dirtyRef.current = false;
        loadedRef.current = true;
      })
      .catch((err) => {
        showToast(err.message || 'Note not found', 'error');
        navigate('/notes', { replace: true });
      })
      .finally(() => setLoading(false));
  }, [id, navigate, searchParams, showToast]);

  const currentPayload = {
    title: title.trim() || 'Untitled Note',
    content,
    subject_id: subjectId ? Number(subjectId) : null,
    tags,
    is_favorite: isFavorite,
    is_pinned: isPinned,
    is_archived: isArchived
  };
  latestPayloadRef.current = currentPayload;

  const performSave = useCallback(
    async (explicit = false) => {
      const payload = latestPayloadRef.current;
      if (!payload) return;

      // Avoid creating empty untitled notes automatically if user hasn't typed anything yet
      if (!noteId && !title.trim() && !content.replace(/<[^>]+>/g, '').trim() && !explicit) {
        return;
      }

      setSaveStatus('saving');
      try {
        if (noteId) {
          const res = await notesApi.update(noteId, payload);
          setTimestamps({ created_at: res.note.created_at, updated_at: res.note.updated_at });
        } else {
          const res = await notesApi.create(payload);
          setNoteId(res.note.id);
          setTimestamps({ created_at: res.note.created_at, updated_at: res.note.updated_at });
          navigate(`/notes/${res.note.id}/edit`, { replace: true });
        }
        dirtyRef.current = false;
        setSaveStatus('saved');
        setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        if (explicit) showToast('Note saved!');
      } catch (err) {
        setSaveStatus('error');
        if (explicit) showToast(err.message || 'Failed to save note', 'error');
      }
    },
    [noteId, title, content, navigate, showToast]
  );

  // Track dirty changes and trigger auto-save debounce
  useEffect(() => {
    if (!loadedRef.current) return;
    dirtyRef.current = true;
    setSaveStatus('dirty');

    const delay = preferences?.auto_save_interval || 1500;
    const timer = setTimeout(() => {
      if (dirtyRef.current) {
        performSave(false);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [title, content, subjectId, tags, isFavorite, isPinned, isArchived, preferences?.auto_save_interval, performSave]);

  // Ctrl+S / Cmd+S shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        performSave(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [performSave]);

  const handleDelete = async () => {
    if (!noteId) {
      navigate('/notes');
      return;
    }
    try {
      await notesApi.delete(noteId);
      showToast('Note moved to Trash.');
      navigate('/notes');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleExportPdf = () => {
    const subjObj = subjects.find((s) => String(s.id) === String(subjectId));
    downloadNoteAsPdf({
      title: title.trim() || 'Untitled Note',
      content,
      subject_name: subjObj?.name || 'Uncategorized',
      tags: tags.map((name) => ({ name })),
      created_at: timestamps.created_at || new Date().toISOString(),
      updated_at: timestamps.updated_at || new Date().toISOString()
    });
    showToast('PDF downloaded!');
  };

  if (loading) {
    return <LoadingSpinner label="Opening note editor..." />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="btn-secondary px-3 py-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {/* Auto-save indicator */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-lavender-200/80 bg-white/80 px-3 py-1 text-xs font-medium dark:border-lavender-800/50 dark:bg-[#1b142a]/80">
            {saveStatus === 'saving' && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-lavender-600" />
                <span className="text-lavender-700 dark:text-lavender-300">Saving...</span>
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-700 dark:text-emerald-300">
                  Saved {lastSavedTime ? `at ${lastSavedTime}` : ''}
                </span>
              </>
            )}
            {saveStatus === 'dirty' && (
              <>
                <Clock className="h-3.5 w-3.5 text-amber-500" />
                <span className="text-amber-700 dark:text-amber-300">Unsaved changes...</span>
              </>
            )}
            {saveStatus === 'error' && (
              <span className="text-rose-600">Auto-save failed. Click Save.</span>
            )}
            {saveStatus === 'idle' && (
              <span className="text-slate-500 dark:text-slate-400">Auto-save ready</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsFavorite((v) => !v)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition inline-flex items-center gap-1.5 ${
              isFavorite
                ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-lavender-200 bg-white/80 text-slate-600 hover:bg-lavender-50 dark:border-lavender-800/50 dark:bg-[#1b142a] dark:text-slate-300'
            }`}
          >
            <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400 text-amber-500' : ''}`} />
            Favorite
          </button>

          <button
            type="button"
            onClick={() => setIsPinned((v) => !v)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition inline-flex items-center gap-1.5 ${
              isPinned
                ? 'border-lavender-400 bg-lavender-100 text-lavender-800 dark:border-lavender-600 dark:bg-lavender-900/60 dark:text-lavender-200'
                : 'border-lavender-200 bg-white/80 text-slate-600 hover:bg-lavender-50 dark:border-lavender-800/50 dark:bg-[#1b142a] dark:text-slate-300'
            }`}
          >
            <Pin className="h-4 w-4" />
            {isPinned ? 'Pinned' : 'Pin'}
          </button>

          {noteId && (
            <button
              type="button"
              onClick={() => setIsArchived((v) => !v)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition inline-flex items-center gap-1.5 ${
                isArchived
                  ? 'border-purple-400 bg-purple-100 text-purple-800 dark:border-purple-600 dark:bg-purple-900/50 dark:text-purple-200'
                  : 'border-lavender-200 bg-white/80 text-slate-600 hover:bg-lavender-50 dark:border-lavender-800/50 dark:bg-[#1b142a] dark:text-slate-300'
              }`}
            >
              <Archive className="h-4 w-4" />
              {isArchived ? 'Archived' : 'Archive'}
            </button>
          )}

          <button type="button" onClick={handleExportPdf} className="btn-secondary px-3 py-2 text-xs">
            <FileDown className="h-4 w-4" />
            PDF
          </button>

          {noteId && (
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-300 inline-flex items-center gap-1.5"
            >
              <Trash2 className="h-4 w-4" />
              Trash
            </button>
          )}

          <button type="button" onClick={() => performSave(true)} className="btn-primary px-4 py-2 text-xs">
            <Save className="h-4 w-4" />
            Save Note
          </button>
        </div>
      </div>

      {/* Note Metadata Card */}
      <div className="glass-card p-5 sm:p-6 space-y-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter note title (e.g., Binary Trees & Traversal Notes)..."
          className="w-full bg-transparent font-display text-2xl font-extrabold text-slate-900 placeholder-slate-400 outline-none sm:text-3xl dark:text-white dark:placeholder-slate-500"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Subject Folder
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="input-field"
            >
              <option value="">General / No Subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Tags
            </label>
            <TagInput tags={tags} onChange={setTags} availableTags={availableTags} />
          </div>
        </div>

        {timestamps.created_at && (
          <div className="flex flex-wrap gap-4 text-xs text-slate-400 pt-1">
            <span>Created: {formatDate(timestamps.created_at)}</span>
            <span>Last edited: {formatDate(timestamps.updated_at)}</span>
          </div>
        )}
      </div>

      {/* Rich Text Editor */}
      <RichTextEditor value={content} onChange={setContent} />
    </div>
  );
}
