import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  FolderKanban,
  Star,
  Clock,
  Archive,
  Trash2,
  Settings,
  LogOut,
  CalendarDays,
  Plus,
  X
} from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/notes', label: 'All Notes', icon: FileText },
  { to: '/subjects', label: 'My Subjects', icon: FolderKanban },
  { to: '/favorites', label: 'Favorites', icon: Star },
  { to: '/recently-added', label: 'Recently Added', icon: Clock },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/archived', label: 'Archived Notes', icon: Archive },
  { to: '/trash', label: 'Trash', icon: Trash2 },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between px-4 py-5">
      <div>
        <div className="mb-6 flex items-center justify-between px-2">
          <Logo to="/dashboard" showTagline />
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="rounded-xl p-1.5 text-slate-500 hover:bg-lavender-100 lg:hidden dark:text-slate-400 dark:hover:bg-lavender-900/40"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <button
          onClick={() => {
            onCloseMobile?.();
            navigate('/notes/new');
          }}
          className="btn-primary mb-6 w-full justify-center py-3"
        >
          <Plus className="h-4 w-4" />
          New Note
        </button>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-lavender-600/15 to-purple-500/15 text-lavender-700 shadow-sm ring-1 ring-lavender-300/60 dark:from-lavender-500/20 dark:to-purple-500/15 dark:text-lavender-200 dark:ring-lavender-700/50'
                    : 'text-slate-600 hover:bg-lavender-100/70 hover:text-lavender-800 dark:text-slate-300 dark:hover:bg-lavender-900/30 dark:hover:text-lavender-200'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-6 border-t border-lavender-200/70 pt-4 dark:border-lavender-800/40">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
        >
          <LogOut className="h-[18px] w-[18px]" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col border-r border-lavender-200/70 bg-white/75 backdrop-blur-xl dark:border-lavender-800/40 dark:bg-[#171124]/85">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 border-r border-lavender-200/70 bg-white/95 backdrop-blur-xl shadow-2xl dark:border-lavender-800/40 dark:bg-[#171124]/95">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
