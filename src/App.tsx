import { useState, useEffect, useCallback } from 'react';
import { Plus, Menu } from 'lucide-react';
import { Header } from './components/Header/Header';
import { Board } from './components/Board/Board';
import { Sidebar } from './components/Sidebar/Sidebar';
import { Overview } from './components/Analytics/Overview';
import { TaskModal } from './components/TaskModal/TaskModal';
import { useTaskStore } from './store/useTaskStore';
import type { Task } from './types';
import type { ViewState } from './components/Sidebar/Sidebar';
import './index.css';
import './styles/components.css';

function App() {
  const { theme } = useTaskStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeView, setActiveView] = useState<ViewState>('board');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleStorageChange = () => {
      useTaskStore.persist.rehydrate();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleOpenModal = useCallback((task?: Task) => {
    setEditingTask(task || null);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setEditingTask(null);
    setIsModalOpen(false);
  }, []);

  return (
    <div className="app-layout">
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="app-main">
        <Header
          mobileMenuButton={
            <button
              className="icon-button mobile-menu-btn"
              onClick={() => setIsMobileSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
          }
        />

        {activeView === 'analytics' && <Overview />}

        {activeView === 'board' && (
          <>
            <div className="board-actions">
              <button className="btn add-task-btn" onClick={() => handleOpenModal()}>
                <Plus size={20} />
                Add Task
              </button>
            </div>
            <Board onEditTask={handleOpenModal} />
          </>
        )}
      </div>

      {isModalOpen && (
        <TaskModal task={editingTask} onClose={handleCloseModal} />
      )}
    </div>
  );
}

export default App;
