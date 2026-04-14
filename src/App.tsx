import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Plus, Menu } from 'lucide-react';
import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from './layouts/Header';
import { Sidebar } from './layouts/Sidebar';
import { AIAssistantDrawer } from './layouts/AIAssistantDrawer';
import { useTaskStore } from './store/useTaskStore';
import type { Task } from './types';
import type { ViewState } from './layouts/Sidebar';

// Lazy load feature views for production optimization
const Board = lazy(() => import('./features/kanban/Board').then(m => ({ default: m.Board })));
const Overview = lazy(() => import('./features/analytics/Overview').then(m => ({ default: m.Overview })));
const TaskModal = lazy(() => import('./features/kanban/TaskModal').then(m => ({ default: m.TaskModal })));
const PlannerView = lazy(() => import('./features/planner/PlannerView').then(m => ({ default: m.PlannerView })));
const SettingsView = lazy(() => import('./features/settings/SettingsView').then(m => ({ default: m.SettingsView })));

const ViewLoading = () => (
  <div className="flex h-full w-full items-center justify-center bg-slate-50/50 dark:bg-background">
     <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
  </div>
);

/**
 * Main StudentOS Application Shell.
 * Optimized for layout stability, cinematic view transitions, 
 * and consistent premium typography.
 */
function App() {
  const { theme } = useTaskStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeView, setActiveView] = useState<ViewState>('analytics');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleOpenModal = useCallback((task?: Task) => {
    setEditingTask(task || null);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setEditingTask(null);
    setIsModalOpen(false);
  }, []);

  const renderView = () => {
    switch (activeView) {
      case 'analytics':
        return <Overview key="analytics" />;
      case 'planner':
        return <PlannerView key="planner" />;
      case 'settings':
        return <SettingsView key="settings" />;
      case 'board':
      default:
        return (
          <div key="board" className="flex flex-1 flex-col overflow-hidden">
            <div className="flex items-center justify-between px-10 py-8">
              <div>
                <h1 className="text-3xl font-black tracking-tight font-outfit text-slate-900 dark:text-white">Project Board</h1>
                <p className="text-sm font-semibold text-slate-500 tracking-tight">Active assignments and module-wise roadmap.</p>
              </div>
              <button 
                className="flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-black uppercase tracking-widest text-white shadow-xl shadow-blue-500/30 transition-all hover:bg-blue-700 hover:scale-[1.03] active:scale-95"
                onClick={() => handleOpenModal()}
              >
                <Plus size={20} />
                Add Strategic Task
              </button>
            </div>
            <Board onEditTask={handleOpenModal} />
          </div>
        );
    }
  };

  return (
    <div className="app-layout font-sans">
      <Toaster 
        position="top-center" 
        richColors 
        toastOptions={{
          style: { borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(10px)' }
        }}
      />
      
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="app-main">
        <Header
          onToggleAi={() => setIsAiAssistantOpen(true)}
          mobileMenuButton={
            <button
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/50 text-slate-600 backdrop-blur-sm dark:bg-slate-800/80 dark:text-slate-300 shadow-sm"
              onClick={() => setIsMobileSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
          }
        />

        <main className="relative flex-1 overflow-y-auto bg-slate-50/50 dark:bg-background">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.02, y: -10 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-h-full w-full flex-col"
            >
              <Suspense fallback={<ViewLoading />}>
                {renderView()}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <Suspense fallback={null}>
            <TaskModal task={editingTask} onClose={handleCloseModal} />
          </Suspense>
        )}
      </AnimatePresence>

      <AIAssistantDrawer 
        isOpen={isAiAssistantOpen} 
        onClose={() => setIsAiAssistantOpen(false)} 
      />
    </div>
  );
}

export default App;
