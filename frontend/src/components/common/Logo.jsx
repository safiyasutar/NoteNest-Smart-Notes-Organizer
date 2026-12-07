import { Link } from 'react-router-dom';

export default function Logo({ to = '/', size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`${iconSize} flex items-center justify-center rounded-xl bg-gradient-to-br from-lavender-500 via-purple-600 to-indigo-600 text-white shadow-md shadow-lavender-500/30 transition-transform duration-300 group-hover:scale-105`}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="2.1">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 4.5h7.5L19 9v10.5a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19.5V6A1.5 1.5 0 0 1 7 4.5Z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M14 4.5V9h4.5" />
          <path strokeLinecap="round" d="M8.5 13h7M8.5 16.5h5" />
        </svg>
      </div>
      <div className="flex flex-col leading-tight">
        <span className={`font-display font-extrabold tracking-tight text-slate-900 dark:text-white ${textSize}`}>
          Note<span className="text-lavender-600 dark:text-lavender-400">Nest</span>
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Smart Notes Organizer
          </span>
        )}
      </div>
    </Link>
  );
}
