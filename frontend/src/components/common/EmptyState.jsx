export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender-100 to-purple-100 text-lavender-600 shadow-inner dark:from-lavender-900/50 dark:to-purple-900/40 dark:text-lavender-300">
          <Icon className="h-8 w-8" />
        </div>
      )}
      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
