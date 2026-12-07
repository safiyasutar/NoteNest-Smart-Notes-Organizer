import { Link } from 'react-router-dom';
import {
  BookOpen,
  GitBranch,
  Code2,
  Calculator,
  Cpu,
  Terminal,
  Network,
  FlaskConical,
  Globe,
  Layers,
  Pencil,
  Trash2,
  ArrowUpRight
} from 'lucide-react';

export const SUBJECT_ICONS = {
  BookOpen,
  GitBranch,
  Code2,
  Calculator,
  Cpu,
  Terminal,
  Network,
  FlaskConical,
  Globe,
  Layers
};

export function getSubjectIcon(name) {
  return SUBJECT_ICONS[name] || BookOpen;
}

export default function SubjectCard({ subject, onEdit, onDelete }) {
  const Icon = getSubjectIcon(subject.icon);
  const color = subject.color || '#8b5cf6';

  return (
    <div className="glass-card-hover group relative flex flex-col justify-between p-5">
      <div>
        <div className="mb-4 flex items-start justify-between gap-2">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-105"
            style={{ backgroundColor: `${color}1f`, color }}
          >
            <Icon className="h-6 w-6" />
          </div>

          <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onEdit(subject);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-lavender-100 hover:text-lavender-700 dark:hover:bg-lavender-900/50 dark:hover:text-lavender-200"
                title="Rename or edit subject"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onDelete(subject);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                title="Delete subject"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <Link to={`/subjects/${subject.id}`} className="block">
          <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-lavender-700 dark:text-white dark:group-hover:text-lavender-300 transition-colors">
            {subject.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400 min-h-[32px]">
            {subject.description || 'Organize lecture notes, summaries, and study guides.'}
          </p>
        </Link>
      </div>

      <Link
        to={`/subjects/${subject.id}`}
        className="mt-4 flex items-center justify-between border-t border-lavender-100/80 pt-3 text-xs font-semibold dark:border-lavender-800/40"
      >
        <span
          className="rounded-full px-2.5 py-0.5"
          style={{ backgroundColor: `${color}1a`, color }}
        >
          {subject.note_count ?? 0} {subject.note_count === 1 ? 'Note' : 'Notes'}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-500 group-hover:text-lavender-600 dark:text-slate-400 dark:group-hover:text-lavender-300">
          Open <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </div>
  );
}
