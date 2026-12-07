import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Trash2, FileText } from 'lucide-react';
import { notesApi, subjectsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import NoteCard from '../components/notes/NoteCard';
import SubjectModal from '../components/subjects/SubjectModal';
import { getSubjectIcon } from '../components/subjects/SubjectCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export default function SubjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [subject, setSubject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await subjectsApi.get(id);
      setSubject(res.subject);
      setNotes(res.notes || []);
    } catch (err) {
      showToast(err.message || 'Subject not found', 'error');
      navigate('/subjects', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showToast]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleUpdateSubject = async (payload) => {
    await subjectsApi.update(subject.id, payload);
    showToast('Subject updated!');
    loadDetails();
  };

  const handleDeleteSubject = async () => {
    if (!window.confirm(`Delete "${subject.name}"? Its notes will stay safe in All Notes.`)) return;
    try {
      await subjectsApi.delete(subject.id);
      showToast('Subject deleted.');
      navigate('/subjects');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleNote = async (note, field) => {
    try {
      await notesApi.toggle(note.id, field);
      loadDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteNote = async (note) => {
    try {
      await notesApi.delete(note.id);
      showToast('Note moved to Trash.');
      loadDetails();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Opening subject folder..." />;
  }

  if (!subject) return null;

  const Icon = getSubjectIcon(subject.icon);
  const color = subject.color || '#8b5cf6';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/subjects" className="btn-secondary px-3 py-2">
          <ArrowLeft className="h-4 w-4" />
          All Subjects
        </Link>
      </div>

      {/* Subject Banner */}
      <div className="glass-card p-6 sm:p-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl shadow-sm"
            style={{ backgroundColor: `${color}1f`, color }}
          >
            <Icon className="h-8 w-8" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                {subject.name}
              </h1>
              <span
                className="rounded-full px-3 py-0.5 text-xs font-bold"
                style={{ backgroundColor: `${color}1f`, color }}
              >
                {notes.length} {notes.length === 1 ? 'Note' : 'Notes'}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {subject.description || 'All study sheets and lecture summaries for this subject.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={() => setEditOpen(true)} className="btn-secondary">
            <Pencil className="h-4 w-4" />
            Rename / Edit
          </button>
          <button
            onClick={handleDeleteSubject}
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-300 inline-flex items-center gap-1.5"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          <Link to={`/notes/new?subjectId=${subject.id}`} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Note in Subject
          </Link>
        </div>
      </div>

      {/* Subject Notes */}
      {notes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={`No notes in ${subject.name} yet`}
          description="Create your first note inside this subject folder."
          action={
            <Link to={`/notes/new?subjectId=${subject.id}`} className="btn-primary">
              <Plus className="h-4 w-4" />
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
              onToggleFavorite={(n) => handleToggleNote(n, 'favorite')}
              onTogglePin={(n) => handleToggleNote(n, 'pinned')}
              onToggleArchive={(n) => handleToggleNote(n, 'archived')}
              onDelete={handleDeleteNote}
            />
          ))}
        </div>
      )}

      <SubjectModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleUpdateSubject}
        initialSubject={subject}
      />
    </div>
  );
}
