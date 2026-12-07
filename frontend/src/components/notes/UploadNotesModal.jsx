import { useState } from 'react';
import { Upload, FileText, CheckCircle2 } from 'lucide-react';
import Modal from '../common/Modal';
import { notesApi } from '../../services/api';

export default function UploadNotesModal({ isOpen, onClose, subjects = [], onUploaded }) {
  const [subjectId, setSubjectId] = useState('');
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles(selected);
    setError('');
  };

  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setError('Please select at least one .txt, .md, or .html file.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      for (const file of files) {
        const text = await file.text();
        const title = file.name.replace(/\.(txt|md|markdown|html|htm)$/i, '') || 'Imported Note';
        const isHtml = /\.(html|htm)$/i.test(file.name);
        const htmlContent = isHtml
          ? text
          : text
              .split(/\r?\n\r?\n/)
              .map((para) => `<p>${escapeHtml(para).replace(/\r?\n/g, '<br/>')}</p>`)
              .join('');

        await notesApi.create({
          title,
          content: htmlContent || `<p>${escapeHtml(text)}</p>`,
          subject_id: subjectId ? Number(subjectId) : null,
          tags: ['imported']
        });
      }

      setFiles([]);
      onUploaded?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to upload notes.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Upload Study Notes"
      subtitle="Import .txt, .md, or .html files directly into your organized NoteNest library."
    >
      <form onSubmit={handleUpload} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Assign to Subject (Optional)
          </label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="input-field"
          >
            <option value="">General / Uncategorized</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-lavender-300 bg-lavender-50/60 p-8 text-center transition hover:border-lavender-500 hover:bg-lavender-100/50 dark:border-lavender-700/60 dark:bg-lavender-950/30">
          <Upload className="mb-2.5 h-8 w-8 text-lavender-600 dark:text-lavender-400" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Click to choose note files
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Supports .txt, .md, .markdown, .html
          </p>
          <input
            type="file"
            multiple
            accept=".txt,.md,.markdown,.html,.htm"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {files.length > 0 && (
          <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-lavender-200/70 bg-white/70 p-2.5 dark:border-lavender-800/40 dark:bg-[#161024]/70">
            {files.map((f, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-200">
                <span className="flex items-center gap-2 truncate">
                  <FileText className="h-3.5 w-3.5 text-lavender-600" />
                  {f.name}
                </span>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={uploading} className="btn-primary">
            {uploading ? 'Importing...' : `Import ${files.length || ''} Note${files.length === 1 ? '' : 's'}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
