import React, { useState, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import type { DragStartEvent, DragOverEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { Filter, Sparkles, RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';
import { useTaskStore, INITIAL_COLUMNS } from '../../store/useTaskStore';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { suggestNextBestTaskStructured } from '../../utils/gemini';
import type { Task } from '../../types';

interface BoardProps {
  /** Callback triggered when a task is clicked for editing. */
  onEditTask: (task: Task) => void;
}

/**
 * The core Kanban Board component.
 * Features an AI-powered 'Magic Spotlight' that dims the board 
 * to highlight the AI-recommended task.
 */
export const Board: React.FC<BoardProps> = ({ onEditTask }) => {
  const tasks = useTaskStore(s => s.tasks);
  const reorderTasks = useTaskStore(s => s.reorderTasks);
  const searchQuery = useTaskStore(s => s.searchQuery);
  const moveTask = useTaskStore(s => s.moveTask);
  const sortOption = useTaskStore(s => s.sortOption);
  const apiKey = useTaskStore(s => s.apiKey);

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [filterSubject, setFilterSubject] = useState<string | null>(null);
  const [suggestedTaskId, setSuggestedTaskId] = useState<string | null>(null);
  const [isSpotlightActive, setIsSpotlightActive] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const subjects = useMemo(() => {
    const s = new Set<string>();
    tasks.forEach(t => { if (t.subject) s.add(t.subject); });
    return Array.from(s);
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const finalTasks = useMemo(() => {
    let filtered = tasks.filter((t) =>
      (t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject?.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (!filterSubject || t.subject === filterSubject)
    );

    const pScore = { High: 3, Medium: 2, Low: 1 };
    if (sortOption === 'Priority') {
      filtered = [...filtered].sort((a, b) => pScore[b.priority] - pScore[a.priority]);
    } else if (sortOption === 'Deadline') {
      filtered = [...filtered].sort((a, b) => (a.dueDate || Infinity) - (b.dueDate || Infinity));
    }
    return filtered;
  }, [tasks, searchQuery, sortOption, filterSubject]);

  /** AI logic with Magic Spotlight effect */
  const handleSmartPick = async () => {
    setIsAiLoading(true);
    setSuggestedTaskId(null);
    setIsSpotlightActive(false);
    
    const result = await suggestNextBestTaskStructured(tasks.filter(t => t.columnId !== 'done'), apiKey);
    
    if (result.success && result.data) {
      setSuggestedTaskId(result.data.taskId);
      setIsSpotlightActive(true);
      
      toast.success(`AI Recommendation: ${result.data.taskTitle}`, {
        description: result.data.reason
      });
      
      // Auto-clear highlight after 10 seconds
      setTimeout(() => {
        setSuggestedTaskId(null);
        setIsSpotlightActive(false);
      }, 10000);
    } else if (result.error) {
       toast.error(result.error);
    }
    
    setIsAiLoading(false);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = active.id as string;
    const overId = over.id as string;
    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === 'Task';
    const isOverTask = over.data.current?.type === 'Task';
    const isOverColumn = over.data.current?.type === 'Column';

    if (isActiveTask && isOverTask) {
      const activeIdx = tasks.findIndex(t => t.id === activeId);
      const overIdx = tasks.findIndex(t => t.id === overId);
      if (tasks[activeIdx].columnId !== tasks[overIdx].columnId) {
        moveTask(activeId, tasks[overIdx].columnId);
      } else {
        reorderTasks(arrayMove(tasks, activeIdx, overIdx));
      }
    } else if (isActiveTask && isOverColumn) {
      const activeIdx = tasks.findIndex(t => t.id === activeId);
      if (tasks[activeIdx].columnId !== overId) moveTask(activeId, overId);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      {/* Magic Spotlight Overlay */}
      <AnimatePresence>
        {isSpotlightActive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 bg-slate-900/60 transition-colors pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Board Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-8 py-2 border-b border-white/5 bg-white/30 backdrop-blur-md dark:bg-slate-950/30 mb-4 z-20">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-2">
            <Filter size={12} />
            Focus Area
          </div>
          <button 
            onClick={() => setFilterSubject(null)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              !filterSubject 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                : 'bg-white/50 text-slate-500 hover:bg-slate-100 dark:bg-white/5 dark:text-slate-400'
            }`}
          >
            All
          </button>
          {subjects.map(s => (
            <button
              key={s}
              onClick={() => setFilterSubject(s)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                filterSubject === s 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                  : 'bg-white/50 text-slate-500 hover:bg-slate-100 dark:bg-white/5 dark:text-slate-400'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSmartPick}
            disabled={isAiLoading || tasks.filter(t => t.columnId !== 'done').length === 0}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:bg-indigo-700 active:scale-95 disabled:opacity-30"
          >
            {isAiLoading ? <RefreshCcw size={14} className="animate-spin" /> : <Sparkles size={14} />}
            Smart Pick
          </button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={() => setActiveTask(null)}
      >
        <div className="flex min-h-full gap-6 overflow-x-auto px-8 pb-8 pt-4 scrollbar-hide z-0">
          {INITIAL_COLUMNS.map((col) => (
            <Column
              key={col.id}
              column={col}
              tasks={finalTasks.filter((t) => t.columnId === col.id)}
              onTaskClick={onEditTask}
              suggestedTaskId={suggestedTaskId}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeTask && (
            <div className="rotate-2 scale-105 opacity-90 transition-transform">
              <TaskCard task={activeTask} onClick={() => {}} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
};
