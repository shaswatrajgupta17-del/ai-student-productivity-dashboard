import React from 'react';
import { LayoutDashboard, KanbanSquare, Calendar, Settings, Sparkles, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';

export type ViewState = 'board' | 'analytics' | 'planner' | 'settings';

interface SidebarProps {
  activeView: ViewState;
  onViewChange: (view: ViewState) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange, isMobileOpen, onCloseMobile }) => {
  const NavItem = ({ view, icon: Icon, label, delay }: { view: ViewState, icon: any, label: string, delay: number }) => (
    <motion.button 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className={`group relative flex w-full items-center gap-3 rounded-[1.25rem] px-4 py-3.5 text-sm font-semibold transition-all duration-300 ${
        activeView === view 
          ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' 
          : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.03] dark:hover:text-slate-200'
      }`}
      onClick={() => { onViewChange(view); onCloseMobile(); }}
    >
      <Icon size={20} className={activeView === view ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'} />
      <span>{label}</span>
      
      {activeView === view && (
        <motion.div 
          layoutId="active-pill"
          className="absolute left-0 h-6 w-1 rounded-r-full bg-white"
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}

      {view === 'planner' && (
        <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-lg bg-blue-500/20 text-[10px] text-blue-600 dark:text-blue-400">
          <Sparkles size={10} />
        </span>
      )}
    </motion.button>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden" 
            onClick={onCloseMobile} 
          />
        )}
      </AnimatePresence>
      
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/5 bg-white/80 transition-transform duration-500 ease-in-out backdrop-blur-2xl dark:bg-slate-950/80 lg:static lg:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center px-8 border-b border-white/5">
          <div className="flex items-center gap-3 font-outfit font-black text-xl tracking-tighter text-slate-900 dark:text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-[1rem] bg-blue-600 text-lg shadow-xl shadow-blue-500/20 text-white">🎓</div>
            <span>StudentOS</span>
          </div>
        </div>

        <div className="flex-1 space-y-1.5 p-4 mt-6">
          <NavItem view="analytics" icon={LayoutDashboard} label="Command Center" delay={0.1} />
          <NavItem view="board" icon={KanbanSquare} label="Task Board" delay={0.2} />
          <NavItem view="planner" icon={Calendar} label="Daily Planner" delay={0.3} />
        </div>

        <div className="mt-auto border-t border-white/5 p-4 space-y-1.5">
           <NavItem view="settings" icon={Settings} label="App Settings" delay={0.4} />
           <button className="flex w-full items-center gap-3 rounded-[1.25rem] px-4 py-3.5 text-sm font-semibold text-slate-400 hover:text-rose-500 transition-colors">
              <LogOut size={20} />
              <span>Sign Out</span>
           </button>
        </div>
      </aside>
    </>
  );
};

import { AnimatePresence } from 'framer-motion';
