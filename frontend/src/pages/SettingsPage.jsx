import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Palette,
  Save,
  Download,
  FileJson,
  FileText,
  Sliders,
  LogOut,
  User as UserIcon,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { notesApi, profileApi } from '../services/api';
import { downloadExportBundle } from '../utils/pdfExport';

export default function SettingsPage() {
  const { preferences, setPreferences, logout } = useAuth();
  const { isDark, setSpecificTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [autoSaveInterval, setAutoSaveInterval] = useState(preferences?.auto_save_interval || 1500);
  const [dailyGoal, setDailyGoal] = useState(preferences?.daily_study_goal || 60);
  const [saving, setSaving] = useState(false);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await profileApi.updatePreferences({
        theme: isDark ? 'dark' : 'light',
        auto_save_interval: Number(autoSaveInterval),
        daily_study_goal: Number(dailyGoal)
      });
      setPreferences(res.preferences);
      showToast('Workspace preferences saved!');
    } catch (err) {
      showToast(err.message || 'Could not save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async (format) => {
    try {
      const data = await notesApi.exportAll();
      downloadExportBundle(data, format);
      showToast(`All notes exported as ${format.toUpperCase()}!`);
    } catch (err) {
      showToast(err.message || 'Export failed', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Settings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Customize your NoteNest appearance, auto-save timing, and full library backups.
          </p>
        </div>
        <Link to="/profile" className="btn-secondary">
          <UserIcon className="h-4 w-4" />
          Edit Profile
        </Link>
      </div>

      {/* Appearance */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-lavender-600 dark:text-lavender-400" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Appearance
          </h2>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Choose between the serene lavender daylight palette or deep amethyst dark mode.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setSpecificTheme('light')}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
              !isDark
                ? 'border-lavender-600 bg-lavender-50/90 ring-2 ring-lavender-500/20'
                : 'border-lavender-800/40 hover:bg-lavender-950/40'
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lavender-600 shadow-sm">
              <Sun className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-slate-900 dark:text-white">Lavender Light</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Soft pastel gradients & crisp white</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSpecificTheme('dark')}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
              isDark
                ? 'border-lavender-500 bg-lavender-900/40 ring-2 ring-lavender-500/30'
                : 'border-lavender-200 hover:bg-lavender-50'
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#161024] text-lavender-300 shadow-sm">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-slate-900 dark:text-white">Midnight Amethyst</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Low-glare purple night workspace</p>
            </div>
          </button>
        </div>
      </div>

      {/* Editor & Study Preferences */}
      <form onSubmit={handleSaveSettings} className="glass-card p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-lavender-600 dark:text-lavender-400" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Editor & Study Preferences
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Auto-Save Delay
            </label>
            <select
              value={autoSaveInterval}
              onChange={(e) => setAutoSaveInterval(Number(e.target.value))}
              className="input-field"
            >
              <option value={800}>Fast (0.8 seconds)</option>
              <option value={1500}>Balanced (1.5 seconds)</option>
              <option value={3000}>Relaxed (3 seconds)</option>
              <option value={5000}>Battery Saver (5 seconds)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Daily Study Goal (Minutes)
            </label>
            <input
              type="number"
              min={10}
              max={720}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </form>

      {/* Export & Account */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Download className="h-5 w-5 text-lavender-600 dark:text-lavender-400" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Export All Notes & Backup
          </h2>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Download your entire non-trashed notes collection for offline studying or safe keeping.
        </p>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => handleExport('markdown')} className="btn-secondary">
            <FileText className="h-4 w-4 text-lavender-600" />
            Export All as Markdown (.md)
          </button>
          <button type="button" onClick={() => handleExport('json')} className="btn-secondary">
            <FileJson className="h-4 w-4 text-lavender-600" />
            Export Full Backup (.json)
          </button>
        </div>

        <div className="mt-4 border-t border-lavender-100 pt-4 dark:border-lavender-800/40 flex justify-end">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            Sign Out of NoteNest
          </button>
        </div>
      </div>
    </div>
  );
}
