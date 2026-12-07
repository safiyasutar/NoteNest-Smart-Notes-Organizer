import { Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  Search,
  FileDown,
  ShieldCheck,
  CalendarDays,
  Layers,
  ArrowRight,
  Star,
  Sun,
  Moon,
  CheckCircle2,
  FolderKanban
} from 'lucide-react';
import Logo from '../components/common/Logo';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Layers,
    title: 'Rich Academic Editor',
    desc: 'Format lecture notes with headings, lists, alignment, auto-save status, word count, and reading time.'
  },
  {
    icon: FolderKanban,
    title: 'Subject Folders & Tags',
    desc: 'Organize Data Structures, Java, Mathematics, and more with pastel icons and instant tag filtering.'
  },
  {
    icon: Search,
    title: 'Instant Smart Search',
    desc: 'Find anything across note titles, full content, subjects, or #tags in milliseconds.'
  },
  {
    icon: FileDown,
    title: 'One-Click PDF & Backups',
    desc: 'Export any individual study sheet as a clean formatted PDF or back up your entire library.'
  },
  {
    icon: CalendarDays,
    title: 'Calendar & Study Reminders',
    desc: 'Track notes by date and schedule exam or assignment reminders right inside your workspace.'
  },
  {
    icon: ShieldCheck,
    title: 'Private & Persistent Storage',
    desc: 'Your notes stay safely stored in SQLite with encrypted authentication and strict account isolation.'
  }
];

const STEPS = [
  {
    step: '01',
    title: 'Create Your Student Space',
    desc: 'Register in seconds and personalize your light or dark lavender workspace.'
  },
  {
    step: '02',
    title: 'Set Up Your Subjects',
    desc: 'Add your semester courses or load CS presets with one click.'
  },
  {
    step: '03',
    title: 'Capture, Search & Ace Exams',
    desc: 'Write structured notes with auto-save, pin key chapters, and export PDFs anytime.'
  }
];

export default function LandingPage() {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-mesh-light">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-lavender-200/70 bg-white/75 backdrop-blur-xl dark:border-lavender-800/40 dark:bg-[#171124]/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo to="/" showTagline />
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="rounded-xl border border-lavender-200/80 bg-white/80 p-2 text-slate-600 transition hover:bg-lavender-100 dark:border-lavender-800/50 dark:bg-lavender-950/40 dark:text-lavender-300"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user ? (
              <Link to="/dashboard" className="btn-primary">
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary hidden sm:inline-flex">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-lavender-300/80 bg-white/80 px-4 py-1.5 text-xs font-semibold text-lavender-700 shadow-sm backdrop-blur-md dark:border-lavender-700/60 dark:bg-lavender-950/50 dark:text-lavender-300">
            <Sparkles className="h-3.5 w-3.5" />
            Built for Focused Students & Lifelong Learners
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl lg:text-[64px] lg:leading-[1.08] dark:text-white">
            Your Knowledge.{' '}
            <span className="bg-gradient-to-r from-lavender-600 via-purple-600 to-fuchsia-500 bg-clip-text text-transparent">
              Beautifully Organized.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            NoteNest transforms scattered lecture transcripts, code snippets, and exam prep into a calm,
            lavender-infused workspace—complete with rich editing, subject folders, instant search, study
            reminders, and clean PDF exports.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link to={user ? '/dashboard' : '/register'} className="btn-primary px-7 py-3.5 text-base">
              {user ? 'Open My Workspace' : 'Get Started Free'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/login" className="btn-secondary px-7 py-3.5 text-base">
              Login to Account
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-lavender-600" /> Auto-save rich text editor
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-lavender-600" /> Dark & light glassmorphism
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-lavender-600" /> Instant PDF downloads
            </span>
          </div>
        </div>

        {/* Dashboard Preview Card */}
        <div className="mx-auto mt-16 max-w-6xl">
          <div className="glass-card overflow-hidden p-3 sm:p-5 shadow-glass-lg border-lavender-300/70 dark:border-lavender-700/40">
            <div className="mb-4 flex items-center justify-between border-b border-lavender-200/60 pb-3 dark:border-lavender-800/40">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
                <span className="ml-3 rounded-lg bg-lavender-100/80 px-3 py-1 text-xs font-medium text-lavender-700 dark:bg-lavender-900/50 dark:text-lavender-300">
                  notenest.app/dashboard
                </span>
              </div>
              <span className="text-xs font-semibold text-lavender-600 dark:text-lavender-400">
                Live Workspace Preview
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-12">
              {/* Mock Sidebar */}
              <div className="hidden md:col-span-3 md:flex flex-col gap-2 rounded-2xl bg-lavender-50/80 p-4 dark:bg-[#140e22]/80">
                <div className="mb-2 flex items-center gap-2 font-display text-sm font-bold text-lavender-800 dark:text-lavender-200">
                  <BookOpen className="h-4 w-4 text-lavender-600" />
                  NoteNest Workspace
                </div>
                {['Dashboard', 'All Notes', 'My Subjects', 'Favorites', 'Calendar', 'Trash'].map((item, i) => (
                  <div
                    key={item}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                      i === 0
                        ? 'bg-gradient-to-r from-lavender-600 to-purple-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {item}
                  </div>
                ))}
              </div>

              {/* Mock Main Content */}
              <div className="md:col-span-9 space-y-4">
                <div className="rounded-2xl bg-gradient-to-r from-lavender-600 via-purple-600 to-indigo-600 p-5 text-white shadow-md">
                  <p className="text-xs font-medium text-lavender-100">Smart Academic Dashboard</p>
                  <h3 className="mt-1 font-display text-xl font-bold">Welcome back, Aarav!</h3>
                  <p className="text-xs text-lavender-100/90">
                    Your thoughts, ideas and knowledge, all in one place.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Total Notes', value: '42', color: 'text-lavender-600' },
                    { label: 'Subjects', value: '6', color: 'text-purple-600' },
                    { label: 'Favorites', value: '11', color: 'text-amber-500' },
                    { label: 'Updated', value: '8', color: 'text-emerald-500' }
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-lavender-200/70 bg-white/90 p-3 dark:border-lavender-800/40 dark:bg-[#191228]"
                    >
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                      <p className={`mt-1 font-display text-xl font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      subj: 'Data Structures',
                      title: 'Graph Traversal: BFS vs DFS Complexity',
                      desc: 'Adjacency list traversal takes O(V + E). Queue for BFS, recursion stack for DFS...',
                      color: '#8b5cf6'
                    },
                    {
                      subj: 'Operating Systems',
                      title: 'CPU Scheduling & Deadlock Prevention',
                      desc: 'Round Robin time quantum trade-offs, Banker’s Algorithm safety check steps...',
                      color: '#ec4899'
                    }
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-lavender-200/70 bg-white/90 p-4 dark:border-lavender-800/40 dark:bg-[#191228]"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                          style={{ backgroundColor: `${card.color}1a`, color: card.color }}
                        >
                          {card.subj}
                        </span>
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      </div>
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {card.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-lavender-600 dark:text-lavender-400">
              Everything Students Need
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
              Crafted for clarity, speed, and calm focus
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              Every tool inside NoteNest works together so you spend less time hunting for files and more time mastering your subjects.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass-card-hover p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-100 to-purple-100 text-lavender-700 dark:from-lavender-900/60 dark:to-purple-900/40 dark:text-lavender-300">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl glass-card p-8 sm:p-12">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-lavender-600 dark:text-lavender-400">
              How It Works
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              From messy folders to exam-ready notes in 3 steps
            </h2>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-lavender-200/70 bg-white/80 p-6 dark:border-lavender-800/40 dark:bg-[#191228]/80"
              >
                <span className="font-display text-3xl font-extrabold text-lavender-300 dark:text-lavender-700">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-lavender-200/70 bg-white/60 px-4 py-10 backdrop-blur-md dark:border-lavender-800/40 dark:bg-[#150f22]/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row px-2">
          <Logo to="/" size="sm" />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} NoteNest – Smart Notes Organizer. Crafted for students everywhere.
          </p>
          <div className="flex items-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Link to="/login" className="hover:text-lavender-600">Login</Link>
            <Link to="/register" className="hover:text-lavender-600">Register</Link>
            <Link to="/forgot-password" className="hover:text-lavender-600">Reset Password</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
