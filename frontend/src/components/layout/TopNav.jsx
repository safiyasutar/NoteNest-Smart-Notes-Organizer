import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  CalendarClock,
  CheckCircle2,
  User as UserIcon,
  Settings,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { remindersApi } from '../../services/api';
import { getInitials } from '../../utils/formatters';

export default function TopNav({ onOpenMobile }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [reminders, setReminders] = useState([]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    remindersApi
      .list()
      .then((res) => setReminders((res.reminders || []).filter((r) => !r.is_completed)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/notes?search=${encodeURIComponent(q)}` : '/notes');
  };

  return (
    <header className="sticky top-0 z-20 border-b border-lavender-200/70 bg-white/75 backdrop-blur-xl dark:border-lavender-800/40 dark:bg-[#171124]/80">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobile}
            className="rounded-xl p-2 text-slate-600 hover:bg-lavender-100 lg:hidden dark:text-slate-300 dark:hover:bg-lavender-900/40"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Hello, <span className="font-semibold text-lavender-700 dark:text-lavender-300">{user?.name?.split(' ')[0]}</span> 👋
            </p>
          </div>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes, subjects, or #tags..."
              className="w-full rounded-xl border border-lavender-200/80 bg-lavender-50/70 py-2 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-lavender-500 focus:bg-white focus:ring-4 focus:ring-lavender-500/15 dark:border-lavender-800/50 dark:bg-[#120d1d]/80 dark:text-slate-100 dark:focus:bg-[#1b142a]"
            />
          </div>
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="rounded-xl border border-lavender-200/70 bg-white/80 p-2 text-slate-600 transition hover:bg-lavender-100 hover:text-lavender-700 dark:border-lavender-800/50 dark:bg-lavender-950/40 dark:text-lavender-300 dark:hover:bg-lavender-900/50"
            aria-label="Toggle dark mode"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative rounded-xl border border-lavender-200/70 bg-white/80 p-2 text-slate-600 transition hover:bg-lavender-100 hover:text-lavender-700 dark:border-lavender-800/50 dark:bg-lavender-950/40 dark:text-lavender-300 dark:hover:bg-lavender-900/50"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              {reminders.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-lavender-600 text-[10px] font-bold text-white">
                  {Math.min(reminders.length, 9)}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-lavender-200/80 bg-white/95 p-4 shadow-glass-lg backdrop-blur-xl dark:border-lavender-800/50 dark:bg-[#1c152b]/95">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Study Reminders
                  </h4>
                  <Link
                    to="/calendar"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs font-semibold text-lavender-600 hover:underline dark:text-lavender-400"
                  >
                    Open Calendar
                  </Link>
                </div>
                {reminders.length === 0 ? (
                  <div className="flex flex-col items-center py-5 text-center">
                    <CheckCircle2 className="mb-2 h-6 w-6 text-emerald-500" />
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      All caught up! No pending study reminders.
                    </p>
                  </div>
                ) : (
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {reminders.slice(0, 5).map((r) => (
                      <Link
                        key={r.id}
                        to="/calendar"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-start gap-2.5 rounded-xl border border-lavender-100 bg-lavender-50/60 p-2.5 transition hover:bg-lavender-100/70 dark:border-lavender-800/40 dark:bg-lavender-950/30"
                      >
                        <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-lavender-600 dark:text-lavender-400" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                            {r.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {r.due_date} at {r.due_time}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-xl border border-lavender-200/70 bg-white/80 p-1 pr-2.5 transition hover:border-lavender-300 dark:border-lavender-800/50 dark:bg-lavender-950/40"
            >
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.name}
                  className="h-8 w-8 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-lavender-500 to-purple-600 text-xs font-bold text-white">
                  {getInitials(user?.name)}
                </div>
              )}
              <span className="hidden max-w-[110px] truncate text-sm font-medium text-slate-700 md:block dark:text-slate-200">
                {user?.name}
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-lavender-200/80 bg-white/95 p-2 shadow-glass-lg backdrop-blur-xl dark:border-lavender-800/50 dark:bg-[#1c152b]/95">
                <div className="border-b border-lavender-100 px-3 py-2 dark:border-lavender-800/40">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                </div>
                <div className="mt-1 space-y-0.5">
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-lavender-50 dark:text-slate-200 dark:hover:bg-lavender-900/40"
                  >
                    <UserIcon className="h-4 w-4 text-lavender-600 dark:text-lavender-400" />
                    My Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-lavender-50 dark:text-slate-200 dark:hover:bg-lavender-900/40"
                  >
                    <Settings className="h-4 w-4 text-lavender-600 dark:text-lavender-400" />
                    Settings
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
