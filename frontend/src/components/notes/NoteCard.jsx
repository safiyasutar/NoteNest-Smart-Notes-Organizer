import { Link } from 'react-router-dom';
import {
  Star,
  Pin,
  Pencil,
  Trash2,
  Archive,
  RotateCcw,
  FileDown,
  Clock
} from 'lucide-react';
import { formatDate, formatRelativeTime } from '../../utils/formatters';
import { downloadNoteAsPdf } from '../../utils/pdfExport';

export default function NoteCard({
  note,
  onToggleFavorite,
  onTogglePin,
  onToggleArchive,
  onDelete,
  onRestore,
  trashMode = false
}) {
  const snippet = note.plain_text?.trim() || 'No note content yet. Click edit to start writing.';
  const subjectColor = note.subject_color || '#8b5cf6';

  return (
    <div className="glass-card-hover group flex flex-col justify-between p-5 relative overflow-hidden">
      {note.is_pinned && !trashMode && (
        <div className="absolute right-0 top-0 rounded-bl-xl bg-lavender-600/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-lavender-700 dark:bg-lavender-500/20 dark:text-lavender-300">
          Pinned
        </div>
      )}

      <div>
        {/* Top Row: Subject & Favorite */}
        <div className="mb-3 flex items-center justify-between gap-2">
          {note.subject_name ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{ backgroundColor: `${subjectColor}1a`, color: subjectColor }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: subjectColor }} />
              {note.subject_name}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              General
            </span>
          )}

          {!trashMode && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onTogglePin?.(note)}
                className={`rounded-lg p-1.5 transition ${
                  note.is_pinned
                    ? 'bg-lavender-100 text-lavender-700 dark:bg-lavender-900/60 dark:text-lavender-300'
                    : 'text-slate-400 hover:bg-lavender-50 hover:text-lavender-600 dark:hover:bg-lavender-900/30'
                }`}
                title={note.is_pinned ? 'Unpin note' : 'Pin note'}
              >
                <Pin className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onToggleFavorite?.(note)}
                className={`rounded-lg p-1.5 transition ${
                  note.is_favorite
                    ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
                    : 'text-slate-400 hover:bg-amber-50 hover:text-amber-500 dark:hover:bg-amber-950/30'
                }`}
                title={note.is_favorite ? 'Remove from favorites' : 'Mark as favorite'}
              >
                <Star className={`h-4 w-4 ${note.is_favorite ? 'fill-amber-400' : ''}`} />
              </button>
            </div>
          )}
        </div>

        {/* Title & Preview */}
        {trashMode ? (
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white line-clamp-1">
            {note.title}
          </h3>
        ) : (
          <Link to={`/notes/${note.id}/edit`} className="block">
            <h3 className="font-display text-base font-bold text-slate-900 transition-colors group-hover:text-lavender-700 dark:text-white dark:group-hover:text-lavender-300 line-clamp-1">
              {note.title}
            </h3>
          </Link>
        )}

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 min-h-[60px]">
          {snippet}
        </p>

        {/* Tags */}
        {note.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {note.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.id || tag.name}
                className="rounded-lg bg-lavender-100/80 px-2 py-0.5 text-[11px] font-medium text-lavender-800 dark:bg-lavender-900/50 dark:text-lavender-200"
              >
                #{tag.name}
              </span>
            ))}
            {note.tags.length > 3 && (
              <span className="text-[11px] text-slate-400">+{note.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>

      {/* Footer metadata & actions */}
      <div className="mt-4 border-t border-lavender-100/80 pt-3 dark:border-lavender-800/40">
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-2.5">
          <span>Created {formatDate(note.created_at)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Edited {formatRelativeTime(note.updated_at)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          {trashMode ? (
            <>
              <button
                onClick={() => onRestore?.(note)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restore
              </button>
              <button
                onClick={() => onDelete?.(note)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Forever
              </button>
            </>
          ) : (
            <>
              <Link
                to={`/notes/${note.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-lavender-50 px-3 py-1.5 text-xs font-semibold text-lavender-700 transition hover:bg-lavender-100 dark:bg-lavender-900/40 dark:text-lavender-200 dark:hover:bg-lavender-900/70"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => downloadNoteAsPdf(note)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-lavender-50 hover:text-lavender-700 dark:hover:bg-lavender-900/40 dark:hover:text-lavender-200"
                  title="Download as PDF"
                >
                  <FileDown className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onToggleArchive?.(note)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-lavender-50 hover:text-lavender-700 dark:hover:bg-lavender-900/40 dark:hover:text-lavender-200"
                  title={note.is_archived ? 'Unarchive note' : 'Archive note'}
                >
                  <Archive className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onDelete?.(note)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  title="Move to Trash"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
