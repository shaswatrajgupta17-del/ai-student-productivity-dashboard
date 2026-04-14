/**
 * Sophisticated loading skeletons for AI content.
 * Provides a pulse effect to indicate "AI Thinking" state.
 */
export const AISkeleton: React.FC<{ type: 'card' | 'timeline' }> = ({ type }) => {
  if (type === 'card') {
    return (
      <div className="w-full rounded-[2.5rem] border border-slate-100 bg-white p-8 dark:border-white/5 dark:bg-slate-900">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-200 dark:bg-white/10" />
          <div className="space-y-2">
            <div className="h-2 w-24 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
            <div className="h-2 w-16 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse rounded-xl bg-slate-200 dark:bg-white/10" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-slate-100 dark:bg-white/5" />
          <div className="h-12 w-full animate-pulse rounded-2xl bg-slate-900 dark:bg-white/20" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="relative flex gap-4 pl-4">
          <div className="h-8 w-8 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
          <div className="flex-1 space-y-2">
             <div className="h-4 w-1/4 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
             <div className="h-16 w-full animate-pulse rounded-2xl bg-slate-100 dark:bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
};
