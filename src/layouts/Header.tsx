import React, { useMemo } from 'react';
import { Search, Moon, Sun, Undo2, Redo2, Sparkles } from 'lucide-react';
import { useStore } from 'zustand';
import { useTaskStore } from '../store/useTaskStore';

interface HeaderProps {
  mobileMenuButton?: React.ReactNode;
  onToggleAi?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ mobileMenuButton, onToggleAi }) => {
  const { theme, searchQuery, setSearchQuery, toggleTheme, tasks } = useTaskStore();
  
  const { undo, redo } = useTaskStore.temporal.getState();
  const pastStates = useStore(useTaskStore.temporal, (state) => state.pastStates);
  const futureStates = useStore(useTaskStore.temporal, (state) => state.futureStates);

  const canUndo = pastStates.length > 0;
  const canRedo = futureStates.length > 0;

  const hasUrgentTasks = useMemo(() => {
    const now = Date.now();
    return tasks.some(t => 
      t.columnId !== 'done' && 
      (t.priority === 'High' || (t.dueDate && t.dueDate < now))
    );
  }, [tasks]);

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/5 bg-white/50 px-8 backdrop-blur-3xl dark:bg-background/50 z-30">
      <div className="flex items-center gap-4">
        {mobileMenuButton && <div className="lg:hidden">{mobileMenuButton}</div>}
        <div className="flex items-center gap-2 font-outfit font-black text-xl tracking-tighter lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-lg shadow-lg text-white">🎓</div>
          <span className="text-gradient">StudentOS</span>
        </div>
      </div>

      <div className="mx-8 hidden max-w-xl flex-1 md:block">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-500" size={18} />
          <input
            type="text"
            className="w-full rounded-[1.25rem] border border-slate-200 bg-white/50 py-2.5 pl-12 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-900/50 dark:focus:border-blue-400"
            placeholder="Search tasks, modules, focus areas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          <div className="flex items-center gap-1">
            <button 
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 dark:hover:bg-white/5 dark:hover:text-white transition-all active:scale-95"
              onClick={() => undo()} 
              disabled={!canUndo} 
              title="Undo"
            >
              <Undo2 size={18} />
            </button>
            <button 
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 dark:hover:bg-white/5 dark:hover:text-white transition-all active:scale-95"
              onClick={() => redo()} 
              disabled={!canRedo} 
              title="Redo"
            >
              <Redo2 size={18} />
            </button>
          </div>

          <div className="mx-1 h-6 w-px bg-slate-200 dark:bg-white/10" />

          <button 
            onClick={onToggleAi}
            className="group relative flex h-10 items-center gap-2 rounded-[1.25rem] bg-indigo-600 px-4 text-xs font-bold text-white shadow-xl shadow-indigo-500/30 hover:bg-indigo-700 transition-all active:scale-95"
          >
            <Sparkles size={16} className={hasUrgentTasks ? "animate-pulse" : ""} />
            <span className="hidden lg:block">Ask AI Assistant</span>
            
            {hasUrgentTasks && (
               <div className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
               </div>
            )}
          </button>
        </div>
        
        <div className="mx-1 h-6 w-px bg-slate-200 dark:bg-white/10" />

        <button 
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm border border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-900 dark:border-white/5 dark:text-slate-400 dark:hover:bg-white/5 transition-all active:scale-95"
          onClick={toggleTheme} 
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};
