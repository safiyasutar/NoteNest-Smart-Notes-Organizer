import { useState } from 'react';
import { Hash, X, Plus } from 'lucide-react';

export default function TagInput({ tags = [], onChange, availableTags = [] }) {
  const [input, setInput] = useState('');

  const addTag = (raw) => {
    const clean = raw.trim().replace(/^#/, '').toLowerCase();
    if (!clean) return;
    if (!tags.some((t) => t.toLowerCase() === clean)) {
      onChange([...tags, clean]);
    }
    setInput('');
  };

  const removeTag = (target) => {
    onChange(tags.filter((t) => t !== target));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const suggestions = availableTags
    .map((t) => t.name)
    .filter((name) => !tags.includes(name) && (!input || name.includes(input.toLowerCase())))
    .slice(0, 6);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-lavender-200/90 bg-white/90 px-3 py-2 focus-within:border-lavender-500 focus-within:ring-4 focus-within:ring-lavender-500/15 dark:border-lavender-800/60 dark:bg-[#161024]/90">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-lg bg-lavender-100 px-2.5 py-1 text-xs font-semibold text-lavender-800 dark:bg-lavender-900/60 dark:text-lavender-200"
          >
            <Hash className="h-3 w-3" />
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="ml-0.5 rounded hover:text-rose-600"
              aria-label={`Remove tag ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <div className="flex min-w-[140px] flex-1 items-center gap-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add tag & press Enter..."
            className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none dark:text-slate-100"
          />
          {input.trim() && (
            <button
              type="button"
              onClick={() => addTag(input)}
              className="rounded-lg bg-lavender-100 p-1 text-lavender-700 hover:bg-lavender-200 dark:bg-lavender-900/50 dark:text-lavender-200"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400">Suggestions:</span>
          {suggestions.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => addTag(name)}
              className="rounded-lg border border-lavender-200/70 bg-lavender-50/70 px-2 py-0.5 text-[11px] font-medium text-lavender-700 hover:bg-lavender-100 dark:border-lavender-800/40 dark:bg-lavender-950/40 dark:text-lavender-300"
            >
              +{name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
