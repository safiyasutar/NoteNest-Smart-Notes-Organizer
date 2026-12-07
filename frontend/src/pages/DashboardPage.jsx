import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  FolderKanban,
  Star,
  Sparkles,
  Plus,
  FolderPlus,
  Upload,
  Quote,
  RefreshCw,
  Clock,
  CalendarClock,
  CheckCircle2,
  Circle,
  Trash2,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { notesApi, remindersApi, subjectsApi } from '../services/api';
import NoteCard from '../components/notes/NoteCard';
import SubjectCard from '../components/subjects/SubjectCard';
import SubjectModal from '../components/subjects/SubjectModal';
import UploadNotesModal from '../components/notes/UploadNotesModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { MOTIVATIONAL_QUOTES, formatRelativeTime } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [allSubjects, setAllSubjects] = useState([]);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderDate, setReminderDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [addingReminder, setAddingReminder] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const [sumRes, subjRes] = await Promise.all([notesApi.dashboardSummary(), subjectsApi.list()]);
      setSummary(sumRes);
      setAllSubjects(subjRes.subjects || []);
    } catch (err) {
      showToast(err.message || 'Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleToggleNote = async (note, field) => {
    try {
      await notesApi.toggle(note.id, field);
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteNote = async (note) => {
    try {
      await notesApi.delete(note.id);
      showToast('Note moved to Trash.');
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveSubject = async (payload) => {
    if (editingSubject) {
      await subjectsApi.update(editingSubject.id, payload);
      showToast('Subject updated.');
    } else {
      await subjectsApi.create(payload);
      showToast('Subject created!');
    }
    setEditingSubject(null);
    fetchDashboard();
  };

  const handleDeleteSubject = async (subj) => {
    if (!window.confirm(`Delete subject "${subj.name}"? Notes inside it will remain in All Notes.`)) {
      return;
    }
    try {
      await subjectsApi.delete(subj.id);
      showToast('Subject deleted.');
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSeedSubjects = async () => {
    try {
      await subjectsApi.seedPresets();
      showToast('Added 6 recommended academic subjects!');
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!reminderTitle.trim()) return;
    setAddingReminder(true);
    try {
      await remindersApi.create({
        title: reminderTitle.trim(),
        due_date: reminderDate,
        due_time: '09:00'
      });
      setReminderTitle('');
      showToast('Study reminder added!');
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAddingReminder(false);
    }
  };

  const handleCompleteReminder = async (rem) => {
    try {
      await remindersApi.update(rem.id, { is_completed: !rem.is_completed });
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteReminder = async (id) => {
    try {
      await remindersApi.delete(id);
      fetchDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Preparing your personal workspace..." />;
  }

  const stats = summary?.stats || {
    totalNotes: 0,
    totalSubjects: 0,
    favoriteNotes: 0,
    recentlyUpdated: 0
  };
  const activeQuote = quoteIdx === 0 && summary?.dailyQuote ? summary.dailyQuote : MOTIVATIONAL_QUOTES[quoteIdx % MOTIVATIONAL_QUOTES.length];

  const statCards = [
    {
      label: 'Total Notes',
      value: stats.totalNotes,
      icon: FileText,
      accent: 'from-lavender-500 to-purple-600',
      to: '/notes'
    },
    {
      label: 'Total Subjects',
      value: stats.totalSubjects,
      icon: FolderKanban,
      accent: 'from-indigo-500 to-violet-600',
      to: '/subjects'
    },
    {
      label: 'Favorite Notes',
      value: stats.favoriteNotes,
      icon: Star,
      accent: 'from-amber-400 to-orange-500',
      to: '/favorites'
    },
    {
      label: 'Recently Updated',
      value: stats.recentlyUpdated,
      icon: Clock,
      accent: 'from-emerald-500 to-teal-600',
      to: '/recently-added'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner + Quick Actions */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-lavender-600 via-purple-600 to-indigo-700 p-6 sm:p-8 text-white shadow-glass-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-fuchsia-400/20 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Student Productivity Hub
            </div>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
              Welcome back, {user?.name}!
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-lavender-100">
              Your thoughts, ideas and knowledge, all in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/notes/new')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-lavender-700 shadow-md transition hover:bg-lavender-50 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Create New Note
            </button>
            <button
              onClick={() => {
                setEditingSubject(null);
                setSubjectModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
            >
              <FolderPlus className="h-4 w-4" />
              Add Subject
            </button>
            <button
              onClick={() => setUploadModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
            >
              <Upload className="h-4 w-4" />
              Upload Notes
            </button>
          </div>
        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, accent, to }) => (
          <Link key={label} to={to} className="glass-card-hover p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {label}
              </p>
              <p className="mt-1.5 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                {value}
              </p>
            </div>
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-white shadow-md`}
            >
              <Icon className="h-6 w-6" />
            </div>
          </Link>
        ))}
      </section>

      {/* Motivational Quote + Study Reminders + Recently Viewed */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Daily Quote & Recently Viewed */}
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-card p-6 relative overflow-hidden">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lavender-600 dark:text-lavender-400">
                <Quote className="h-4 w-4" />
                Daily Study Motivation
              </span>
              <button
                onClick={() => setQuoteIdx((i) => i + 1)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-lavender-100 hover:text-lavender-700 dark:hover:bg-lavender-900/50"
                title="Next quote"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="font-display text-base font-semibold leading-relaxed text-slate-800 dark:text-slate-100">
              “{activeQuote.text}”
            </p>
            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              — {activeQuote.author}
            </p>
          </div>

          <div className="glass-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Recently Viewed
              </h2>
              <Link to="/notes" className="text-xs font-semibold text-lavender-600 hover:underline dark:text-lavender-400">
                Browse all
              </Link>
            </div>
            {summary?.recentlyViewed?.length ? (
              <div className="space-y-2.5">
                {summary.recentlyViewed.map((n) => (
                  <Link
                    key={n.id}
                    to={`/notes/${n.id}/edit`}
                    className="flex items-center justify-between rounded-xl border border-lavender-100 bg-lavender-50/50 px-3.5 py-2.5 transition hover:border-lavender-300 hover:bg-lavender-100/60 dark:border-lavender-800/40 dark:bg-lavender-950/30"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {n.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {n.subject_name || 'General'} • Viewed {formatRelativeTime(n.last_viewed_at)}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-lavender-500" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Open any note and it will appear here for quick access.
              </p>
            )}
          </div>
        </div>

        {/* Study Reminders */}
        <div className="glass-card p-6 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-lavender-600 dark:text-lavender-400" />
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Study Reminders
                </h2>
              </div>
              <Link
                to="/calendar"
                className="text-xs font-semibold text-lavender-600 hover:underline dark:text-lavender-400"
              >
                Calendar View
              </Link>
            </div>

            <form onSubmit={handleAddReminder} className="mb-4 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={reminderTitle}
                onChange={(e) => setReminderTitle(e.target.value)}
                placeholder="e.g., Revise Binary Search Trees before quiz..."
                className="input-field flex-1"
              />
              <input
                type="date"
                value={reminderDate}
                onChange={(e) => setReminderDate(e.target.value)}
                className="input-field sm:w-40"
              />
              <button type="submit" disabled={addingReminder} className="btn-primary shrink-0">
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>

            {summary?.upcomingReminders?.length ? (
              <div className="space-y-2">
                {summary.upcomingReminders.map((rem) => (
                  <div
                    key={rem.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-lavender-100 bg-white/70 px-3.5 py-2.5 dark:border-lavender-800/40 dark:bg-[#161024]/70"
                  >
                    <button
                      onClick={() => handleCompleteReminder(rem)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0"
                    >
                      {rem.is_completed ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="h-5 w-5 shrink-0 text-lavender-400 hover:text-lavender-600" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`truncate text-sm font-medium ${
                            rem.is_completed
                              ? 'line-through text-slate-400'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {rem.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Due {rem.due_date} • {rem.due_time}
                        </p>
                      </div>
                    </button>
                    <button
                      onClick={() => handleDeleteReminder(rem.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      title="Delete reminder"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-lavender-200 py-8 text-center dark:border-lavender-800/50">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No upcoming study reminders. Add an exam or revision goal above!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Notes */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Recent Notes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jump back into your pinned and recently edited study sheets.
            </p>
          </div>
          <Link to="/notes" className="btn-secondary text-xs">
            View All Notes
          </Link>
        </div>

        {summary?.recentNotes?.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {summary.recentNotes.map((note) => (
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
        ) : (
          <EmptyState
            icon={FileText}
            title="No notes yet"
            description="Create your first academic note or upload an existing study guide to get started."
            action={
              <button onClick={() => navigate('/notes/new')} className="btn-primary">
                <Plus className="h-4 w-4" />
                Create First Note
              </button>
            }
          />
        )}
      </section>

      {/* My Subjects */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              My Subjects
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your course folders organized with icons and pastel colors.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {allSubjects.length === 0 && (
              <button onClick={handleSeedSubjects} className="btn-secondary text-xs">
                <Sparkles className="h-3.5 w-3.5 text-lavender-600" />
                Load CS Presets
              </button>
            )}
            <Link to="/subjects" className="btn-secondary text-xs">
              Manage Subjects
            </Link>
          </div>
        </div>

        {summary?.subjects?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {summary.subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                onEdit={(s) => {
                  setEditingSubject(s);
                  setSubjectModalOpen(true);
                }}
                onDelete={handleDeleteSubject}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FolderKanban}
            title="No subjects created yet"
            description="Create custom subjects like Data Structures, Java Programming, or Mathematics, or add starter CS subjects in one click."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    setEditingSubject(null);
                    setSubjectModalOpen(true);
                  }}
                  className="btn-primary"
                >
                  <FolderPlus className="h-4 w-4" />
                  Add Subject
                </button>
                <button onClick={handleSeedSubjects} className="btn-secondary">
                  <Sparkles className="h-4 w-4" />
                  Load Starter Subjects
                </button>
              </div>
            }
          />
        )}
      </section>

      <SubjectModal
        isOpen={subjectModalOpen}
        onClose={() => {
          setSubjectModalOpen(false);
          setEditingSubject(null);
        }}
        onSave={handleSaveSubject}
        initialSubject={editingSubject}
      />

      <UploadNotesModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        subjects={allSubjects}
        onUploaded={() => {
          showToast('Notes imported successfully!');
          fetchDashboard();
        }}
      />
    </div>
  );
}
