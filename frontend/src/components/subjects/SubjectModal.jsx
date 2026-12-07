import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { SUBJECT_ICONS } from './SubjectCard';

const PASTEL_COLORS = [
  '#8b5cf6',
  '#ec4899',
  '#6366f1',
  '#14b8a6',
  '#f59e0b',
  '#0ea5e9',
  '#10b981',
  '#f43f5e'
];

export default function SubjectModal({ isOpen, onClose, onSave, initialSubject = null }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PASTEL_COLORS[0]);
  const [icon, setIcon] = useState('BookOpen');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialSubject) {
      setName(initialSubject.name || '');
      setDescription(initialSubject.description || '');
      setColor(initialSubject.color || PASTEL_COLORS[0]);
      setIcon(initialSubject.icon || 'BookOpen');
    } else {
      setName('');
      setDescription('');
      setColor(PASTEL_COLORS[0]);
      setIcon('BookOpen');
    }
    setError('');
  }, [initialSubject, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a subject name.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        color,
        icon
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save subject.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialSubject ? 'Edit Subject' : 'Create New Subject'}
      subtitle="Group your academic notes by course, module, or topic."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Subject Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Data Structures"
            className="input-field"
            autoFocus
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Short Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional course summary or semester"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Folder Color
          </label>
          <div className="flex flex-wrap gap-2.5">
            {PASTEL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-8 w-8 rounded-full transition-transform ${
                  color === c ? 'scale-110 ring-2 ring-offset-2 ring-lavender-500 dark:ring-offset-[#1c152b]' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Subject Icon
          </label>
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(SUBJECT_ICONS).map(([key, IconComponent]) => (
              <button
                key={key}
                type="button"
                onClick={() => setIcon(key)}
                className={`flex items-center justify-center rounded-xl border p-2.5 transition ${
                  icon === key
                    ? 'border-lavender-500 bg-lavender-50 text-lavender-700 dark:border-lavender-400 dark:bg-lavender-900/50 dark:text-lavender-200'
                    : 'border-lavender-200/70 text-slate-500 hover:bg-lavender-50/70 dark:border-lavender-800/40 dark:text-slate-400'
                }`}
                title={key}
              >
                <IconComponent className="h-5 w-5" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Saving...' : initialSubject ? 'Save Changes' : 'Add Subject'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
