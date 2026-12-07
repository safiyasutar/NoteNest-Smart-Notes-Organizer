import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  FileText,
  CheckCircle2,
  Circle,
  Trash2
} from 'lucide-react';
import { notesApi, remindersApi, subjectsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toLocalYmd(dateStr) {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const normalized = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function CalendarPage() {
  const { showToast } = useToast();
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('09:00');
  const [newSubjectId, setNewSubjectId] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [nRes, rRes, sRes] = await Promise.all([
        notesApi.list({ archived: 'all' }),
        remindersApi.list(),
        subjectsApi.list()
      ]);
      setNotes(nRes.notes || []);
      setReminders(rRes.reminders || []);
      setSubjects(sRes.subjects || []);
    } catch (err) {
      showToast(err.message || 'Could not load calendar data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let day = 1; day <= totalDays; day++) {
      const ymd = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ day, ymd });
    }
    return cells;
  }, [year, month]);

  const notesByDay = useMemo(() => {
    const map = {};
    for (const n of notes) {
      const ymd = toLocalYmd(n.updated_at || n.created_at);
      if (!ymd) continue;
      if (!map[ymd]) map[ymd] = [];
      map[ymd].push(n);
    }
    return map;
  }, [notes]);

  const remindersByDay = useMemo(() => {
    const map = {};
    for (const r of reminders) {
      if (!r.due_date) continue;
      if (!map[r.due_date]) map[r.due_date] = [];
      map[r.due_date].push(r);
    }
    return map;
  }, [reminders]);

  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      await remindersApi.create({
        title: newTitle.trim(),
        due_date: selectedDay,
        due_time: newTime,
        subject_id: newSubjectId ? Number(newSubjectId) : null
      });
      setNewTitle('');
      showToast('Reminder scheduled!');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleReminder = async (rem) => {
    try {
      await remindersApi.update(rem.id, { is_completed: !rem.is_completed });
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteReminder = async (id) => {
    try {
      await remindersApi.delete(id);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading study calendar..." />;
  }

  const dayNotes = notesByDay[selectedDay] || [];
  const dayReminders = remindersByDay[selectedDay] || [];
  const todayYmd = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Study Calendar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track when notes were created or edited and schedule upcoming study reminders.
          </p>
        </div>
        <Link to="/notes/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          New Note
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Monthly Grid */}
        <div className="glass-card p-5 sm:p-6 lg:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                className="btn-secondary p-2"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  const now = new Date();
                  setCurrentDate(now);
                  setSelectedDay(now.toISOString().slice(0, 10));
                }}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Today
              </button>
              <button
                onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                className="btn-secondary p-2"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400 mb-2">
            {DAYS.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="h-20 rounded-xl" />;

              const nCount = (notesByDay[cell.ymd] || []).length;
              const rCount = (remindersByDay[cell.ymd] || []).length;
              const isSelected = cell.ymd === selectedDay;
              const isToday = cell.ymd === todayYmd;

              return (
                <button
                  key={cell.ymd}
                  onClick={() => setSelectedDay(cell.ymd)}
                  className={`flex h-20 flex-col justify-between rounded-xl border p-2 text-left transition ${
                    isSelected
                      ? 'border-lavender-600 bg-lavender-100/80 shadow-sm dark:border-lavender-400 dark:bg-lavender-900/50'
                      : 'border-lavender-100 bg-white/70 hover:border-lavender-300 dark:border-lavender-800/40 dark:bg-[#161024]/70'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      isToday
                        ? 'bg-lavender-600 text-white'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {cell.day}
                  </span>

                  <div className="flex flex-wrap gap-1">
                    {nCount > 0 && (
                      <span className="rounded-md bg-lavender-200/80 px-1.5 py-0.5 text-[10px] font-bold text-lavender-900 dark:bg-lavender-800/70 dark:text-lavender-100">
                        {nCount}N
                      </span>
                    )}
                    {rCount > 0 && (
                      <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/60 dark:text-amber-200">
                        {rCount}R
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details */}
        <div className="glass-card p-5 sm:p-6 lg:col-span-4 space-y-5">
          <div className="flex items-center gap-2 border-b border-lavender-100 pb-3 dark:border-lavender-800/40">
            <CalendarDays className="h-5 w-5 text-lavender-600 dark:text-lavender-400" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {selectedDay}
            </h3>
          </div>

          {/* Add Reminder for Selected Day */}
          <form onSubmit={handleAddReminder} className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Schedule Reminder
            </p>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Exam, quiz, or study goal..."
              className="input-field"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="input-field"
              />
              <select
                value={newSubjectId}
                onChange={(e) => setNewSubjectId(e.target.value)}
                className="input-field"
              >
                <option value="">Any Subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary w-full py-2 text-xs">
              <Plus className="h-4 w-4" />
              Add Reminder for {selectedDay}
            </button>
          </form>

          {/* Reminders on Day */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Reminders ({dayReminders.length})
            </p>
            {dayReminders.length === 0 ? (
              <p className="text-xs text-slate-400">No reminders on this date.</p>
            ) : (
              <div className="space-y-2">
                {dayReminders.map((rem) => (
                  <div
                    key={rem.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-lavender-100 bg-white/70 px-3 py-2 dark:border-lavender-800/40 dark:bg-[#161024]/70"
                  >
                    <button
                      onClick={() => handleToggleReminder(rem)}
                      className="flex items-center gap-2 text-left min-w-0 flex-1"
                    >
                      {rem.is_completed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-lavender-400" />
                      )}
                      <div className="min-w-0">
                        <p className={`truncate text-xs font-semibold ${rem.is_completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                          {rem.title}
                        </p>
                        <p className="text-[10px] text-slate-400">{rem.due_time}</p>
                      </div>
                    </button>
                    <button
                      onClick={() => handleDeleteReminder(rem.id)}
                      className="text-slate-400 hover:text-rose-500 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes on Day */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Notes Activity ({dayNotes.length})
            </p>
            {dayNotes.length === 0 ? (
              <p className="text-xs text-slate-400">No notes created or updated on this date.</p>
            ) : (
              <div className="space-y-2">
                {dayNotes.map((n) => (
                  <Link
                    key={n.id}
                    to={`/notes/${n.id}/edit`}
                    className="flex items-center gap-2.5 rounded-xl border border-lavender-100 bg-lavender-50/60 px-3 py-2 transition hover:bg-lavender-100 dark:border-lavender-800/40 dark:bg-lavender-950/30"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-lavender-600 dark:text-lavender-400" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {n.title}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {n.subject_name || 'General'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
